import { Icon } from "@iconify/react";
import { useCallback, useState } from "react";
import type { PreviewCardData } from "../../data/mock-data";
import { getHoverBackgroundFromImage } from "../../lib/dominant-color";

type PreviewCardProps = PreviewCardData;

export const PreviewCard = ({
	title,
	channelName,
	views,
	timeAgo,
	thumbnailUrl,
	avatarUrl,
}: PreviewCardProps) => {
	const [hoverBg, setHoverBg] = useState<string | null>(null);

	const handleThumbnailLoad = useCallback(
		(event: React.SyntheticEvent<HTMLImageElement>) => {
			try {
				setHoverBg(getHoverBackgroundFromImage(event.currentTarget));
			} catch {
				setHoverBg(null);
			}
		},
		[],
	);

	return (
		<div className="group relative z-0 -m-3 w-full min-w-0 cursor-pointer p-2.5 transition-[z-index] duration-0 hover:z-20">
			{/* Tinted from thumbnail dominant color on load */}
			<div
				aria-hidden
				className={`pointer-events-none absolute inset-0 z-0 rounded-2xl opacity-0 shadow-none transition-[opacity,box-shadow,background-color] duration-200 ease-out group-hover:-inset-0.5 group-hover:opacity-100 group-hover:shadow-[0_4px_32px_rgba(0,0,0,0.45)] ${hoverBg ? "" : "bg-button"}`}
				style={hoverBg ? { backgroundColor: hoverBg } : undefined}
			/>

			<div className="relative z-10">
				<img
					src={thumbnailUrl}
					alt=""
					crossOrigin="anonymous"
					onLoad={handleThumbnailLoad}
					className="h-44 w-full shrink-0 rounded-xl object-cover bg-neutral-900"
				/>

				<div className="mt-2.5 flex flex-row items-start gap-2.5">
					<img
						src={avatarUrl}
						alt=""
						className="h-9 w-9 min-h-9 min-w-9 shrink-0 rounded-full bg-neutral-900 object-cover"
					/>

					<div className="flex min-w-0 flex-1 flex-col gap-1">
						<div className="relative flex w-full flex-row justify-between gap-3">
							<span className="mr-8 line-clamp-2 text-lg font-medium leading-5">
								{title}
							</span>

							<button
								type="button"
								className="absolute top-0 right-0 cursor-pointer rounded-full p-1 text-xs text-foreground transition-opacity duration-200 ease-out hover:bg-neutral-700"
							>
								<Icon icon="mdi:dots-vertical" className="h-5.5 w-5.5" />
							</button>
						</div>

						<span className="line-clamp-1 text-xs text-foreground/60">
							{channelName}
						</span>
						<span className="line-clamp-1 text-xs text-foreground/60">
							{views} <span className="text-lg leading-0 align-middle">·</span>{" "}
							{timeAgo}
						</span>
					</div>
				</div>
			</div>
		</div>
	);
};
