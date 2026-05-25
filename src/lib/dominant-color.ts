type Rgb = { r: number; g: number; b: number };
type Hsl = { h: number; s: number; l: number };

const FALLBACK_HOVER = "#272727";
const HUE_BINS = 36;
const SAMPLE_WIDTH = 80;

type ColorBucket = {
	r: number;
	g: number;
	b: number;
	weight: number;
	satSum: number;
	lightSum: number;
};

function rgbToHsl(r: number, g: number, b: number): Hsl {
	const rn = r / 255;
	const gn = g / 255;
	const bn = b / 255;
	const max = Math.max(rn, gn, bn);
	const min = Math.min(rn, gn, bn);
	const l = (max + min) / 2;

	if (max === min) {
		return { h: 0, s: 0, l };
	}

	const d = max - min;
	const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
	let h = 0;

	if (max === rn) {
		h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6;
	} else if (max === gn) {
		h = ((bn - rn) / d + 2) / 6;
	} else {
		h = ((rn - gn) / d + 4) / 6;
	}

	return { h, s, l };
}

function hslToRgb(h: number, s: number, l: number): Rgb {
	if (s === 0) {
		const v = Math.round(l * 255);
		return { r: v, g: v, b: v };
	}

	const hue2rgb = (p: number, q: number, t: number) => {
		let x = t;
		if (x < 0) x += 1;
		if (x > 1) x -= 1;
		if (x < 1 / 6) return p + (q - p) * 6 * x;
		if (x < 1 / 2) return q;
		if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6;
		return p;
	};

	const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
	const p = 2 * l - q;

	return {
		r: Math.round(hue2rgb(p, q, h + 1 / 3) * 255),
		g: Math.round(hue2rgb(p, q, h) * 255),
		b: Math.round(hue2rgb(p, q, h - 1 / 3) * 255),
	};
}

function lightnessScore(l: number): number {
	if (l < 0.08 || l > 0.92) return 0.15;
	if (l < 0.15 || l > 0.85) return 0.45;
	return 1 - Math.abs(l - 0.42) * 1.1;
}

function spatialWeight(
	x: number,
	y: number,
	width: number,
	height: number,
): number {
	const nx = (x / (width - 1 || 1) - 0.5) * 2;
	const ny = (y / (height - 1 || 1) - 0.5) * 2;
	const distSq = nx * nx + ny * ny;
	return 1 + Math.max(0, 1.25 - distSq);
}

function isExtremeRgb(r: number, g: number, b: number): boolean {
	const max = Math.max(r, g, b);
	const min = Math.min(r, g, b);
	return max < 20 || min > 245;
}

function bucketScore(bucket: ColorBucket): number {
	if (bucket.weight <= 0) return 0;

	const sat = bucket.satSum / bucket.weight;
	const light = bucket.lightSum / bucket.weight;

	return bucket.weight * (0.35 + sat * 0.65) * lightnessScore(light);
}

function bucketToRgb(bucket: ColorBucket): Rgb {
	return {
		r: Math.round(bucket.r / bucket.weight),
		g: Math.round(bucket.g / bucket.weight),
		b: Math.round(bucket.b / bucket.weight),
	};
}

function addToBucket(
	bucket: ColorBucket,
	r: number,
	g: number,
	b: number,
	weight: number,
	hsl: Hsl,
) {
	bucket.r += r * weight;
	bucket.g += g * weight;
	bucket.b += b * weight;
	bucket.weight += weight;
	bucket.satSum += hsl.s * weight;
	bucket.lightSum += hsl.l * weight;
}

function createBucket(): ColorBucket {
	return { r: 0, g: 0, b: 0, weight: 0, satSum: 0, lightSum: 0 };
}

function pickBestBucket(buckets: ColorBucket[]): Rgb | null {
	const ranked = buckets
		.map((bucket, index) => ({ bucket, index, score: bucketScore(bucket) }))
		.filter((entry) => entry.score > 0)
		.sort((a, b) => b.score - a.score);

	if (ranked.length === 0) return null;

	const vibrant = ranked.find(
		(entry) => entry.bucket.satSum / entry.bucket.weight >= 0.14,
	);
	const winner = vibrant ?? ranked[0];

	return bucketToRgb(winner.bucket);
}

export function getDominantRgb(image: HTMLImageElement): Rgb | null {
	const canvas = document.createElement("canvas");
	const ctx = canvas.getContext("2d", { willReadFrequently: true });
	if (!ctx || image.naturalWidth === 0) return null;

	const aspect = image.naturalWidth / image.naturalHeight;
	canvas.width =
		aspect >= 1 ? SAMPLE_WIDTH : Math.max(1, Math.round(SAMPLE_WIDTH * aspect));
	canvas.height =
		aspect >= 1 ? Math.max(1, Math.round(SAMPLE_WIDTH / aspect)) : SAMPLE_WIDTH;

	ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

	const { data, width, height } = ctx.getImageData(
		0,
		0,
		canvas.width,
		canvas.height,
	);
	const hueBuckets = Array.from({ length: HUE_BINS }, createBucket);
	const grayBucket = createBucket();

	for (let y = 0; y < height; y += 2) {
		for (let x = 0; x < width; x += 2) {
			const i = (y * width + x) * 4;
			const r = data[i];
			const g = data[i + 1];
			const b = data[i + 2];
			const a = data[i + 3];

			if (a < 140 || isExtremeRgb(r, g, b)) continue;

			const hsl = rgbToHsl(r, g, b);
			const weight = spatialWeight(x, y, width, height) * (a / 255);

			if (hsl.s < 0.1) {
				addToBucket(grayBucket, r, g, b, weight, hsl);
				continue;
			}

			const bin = Math.min(HUE_BINS - 1, Math.floor(hsl.h * HUE_BINS));
			addToBucket(hueBuckets[bin], r, g, b, weight, hsl);
		}
	}

	const chromatic = pickBestBucket(hueBuckets);
	if (chromatic) return chromatic;

	if (grayBucket.weight > 0) return bucketToRgb(grayBucket);

	return null;
}

export function toHoverBackground(rgb: Rgb): string {
	const { h, s } = rgbToHsl(rgb.r, rgb.g, rgb.b);
	const tinted = hslToRgb(h, Math.min(0.55, Math.max(0.22, s)), 0.17);
	return `rgb(${tinted.r}, ${tinted.g}, ${tinted.b})`;
}

export function getHoverBackgroundFromImage(image: HTMLImageElement): string {
	const rgb = getDominantRgb(image);
	return rgb ? toHoverBackground(rgb) : FALLBACK_HOVER;
}
