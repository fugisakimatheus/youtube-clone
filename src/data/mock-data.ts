import { fakerPT_BR as f } from "@faker-js/faker";

f.seed(100);

export type PreviewCardData = {
	id: string;
	title: string;
	channelName: string;
	views: string;
	timeAgo: string;
	thumbnailUrl: string;
	avatarUrl: string;
};

export type ChannelData = {
	id: string;
	name: string;
	avatarUrl: string;
};

function formatViews(count: number): string {
	if (count >= 1_000_000) {
		const millions = (count / 1_000_000).toFixed(1).replace(".0", "");
		return `${millions} mi visualizações`;
	}
	if (count >= 1_000) {
		const thousands = Math.round(count / 1_000);
		return `${thousands} mil visualizações`;
	}
	return `${count} visualizações`;
}

function formatTimeAgo(date: Date): string {
	const diffMs = Date.now() - date.getTime();
	const hours = Math.floor(diffMs / (1000 * 60 * 60));

	if (hours < 1) return "há poucos minutos";
	if (hours < 24) {
		return `há ${hours} hora${hours === 1 ? "" : "s"}`;
	}

	const days = Math.floor(hours / 24);
	if (days < 7) return `há ${days} dia${days === 1 ? "" : "s"}`;

	const weeks = Math.floor(days / 7);
	if (weeks < 5) return `há ${weeks} semana${weeks === 1 ? "" : "s"}`;

	const months = Math.floor(days / 30);
	return `há ${months} ${months === 1 ? "mês" : "meses"}`;
}

function createPreviewCard(): PreviewCardData {
	const views = f.number.int({ min: 500, max: 50_000_000 });

	return {
		id: f.string.uuid(),
		title: f.lorem.sentence({ min: 4, max: 10 }).replace(/\.$/, ""),
		channelName: f.person.fullName(),
		views: formatViews(views),
		timeAgo: formatTimeAgo(f.date.recent({ days: 60 })),
		thumbnailUrl: f.image.urlPicsumPhotos({ width: 640, height: 360 }),
		avatarUrl: f.image.avatar(),
	};
}

function createChannel(): ChannelData {
	const name = f.person.fullName();

	return {
		id: f.string.uuid(),
		name,
		avatarUrl: f.image.avatar(),
	};
}

export const previewCards = Array.from({ length: 14 }, createPreviewCard);
export const subscribedChannels = Array.from({ length: 4 }, createChannel);
