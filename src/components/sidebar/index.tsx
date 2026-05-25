import { Icon } from "@iconify/react";
import type { ChannelData } from "../../data/mock-data";

const Link = ({
	href,
	isActive = false,
	children,
	className,
}: {
	href: string;
	isActive?: boolean;
	children: React.ReactNode;
	className?: string;
}) => {
	const activeStyles = isActive ? "bg-button hover:bg-neutral-700/80!" : "";
	return (
		<a
			href={href}
			className={`px-2 flex flex-row font-thin! hover:bg-button items-center gap-5 text-[13px] rounded-lg p-1.5! transition-all duration-100 ease-linear ${activeStyles} ${className}`}
		>
			{children}
		</a>
	);
};

type SidebarProps = {
	channels: ChannelData[];
};

export const Sidebar = ({ channels }: SidebarProps) => {
	return (
		<div className="pt-1.5 pb-4 flex flex-col gap-1 overflow-hidden hover:overflow-y-auto fixed top-14 left-0 h-[calc(100vh-56px)] w-60 min-w-60 bg-background">
			<Link href="/" isActive className="mx-3.5">
				<Icon icon="ic:round-home" className="w-6 h-6" />
				Início
			</Link>

			<Link href="/shorts" className="mx-3.5">
				<Icon icon="proicons:youtube-shorts" className="w-6 h-6" />
				Shorts
			</Link>

			<div className="h-px min-h-px w-full bg-neutral-700/70 my-2" />

			<Link href="/subscriptions" className="mx-3.5 gap-2! text-sm!">
				<span className="text-sm! font-medium!">Inscrições</span>
				<Icon icon="mingcute:right-line" className="w-4 h-4" />
			</Link>

			{channels.map((channel) => (
				<Link
					key={channel.id}
					href={`/channel/${channel.id}`}
					className="mx-3.5"
				>
					<img
						src={channel.avatarUrl}
						alt=""
						className="w-6 h-6 min-w-6 min-h-6 rounded-full bg-neutral-700/80 object-cover"
					/>
					<span className="max-w-[150px] truncate">{channel.name}</span>
				</Link>
			))}

			<div className="h-px min-h-px w-full bg-neutral-700/70 my-2" />

			<Link href="/you" className="mx-3.5 gap-2! text-sm!">
				<span className="text-sm! font-medium!">Você</span>
				<Icon icon="mingcute:right-line" className="w-4 h-4" />
			</Link>

			<Link href="/history" className="mx-3.5">
				<Icon icon="material-symbols:history" className="w-6 h-6" />
				Histórico
			</Link>

			<Link href="/playlists" className="mx-3.5 gap-4.5!">
				<Icon icon="ic:round-playlist-play" className="w-6.5 h-6.5" />
				Playlists
			</Link>

			<Link href="/watch-later" className="mx-3.5">
				<Icon
					icon="material-symbols:schedule-outline-rounded"
					className="w-6 h-6"
				/>
				Assistir mais tarde
			</Link>

			<Link href="/liked-videos" className="mx-3.5 gap-5.5!">
				<Icon icon="fluent-mdl2:like" className="w-5.5 h-5.5" />
				Videos com "Gostei"
			</Link>

			<Link href="/downloads" className="mx-3.5">
				<Icon icon="fe:download" className="w-6 h-6" />
				Downloads
			</Link>

			<div className="h-px min-h-px w-full bg-neutral-700/70 my-2" />

			<span className="text-sm! font-medium! inline-block mx-5 mt-1">
				Explorar
			</span>

			<Link href="/shopping" className="mx-3.5">
				<Icon icon="material-symbols:local-mall-outline" className="w-6 h-6" />
				Shopping
			</Link>

			<Link href="/music" className="mx-3.5">
				<Icon icon="ph:music-note" className="w-6 h-6" />
				Música
			</Link>

			<Link href="/movies" className="mx-3.5">
				<Icon
					icon="material-symbols-light:movie-outline-rounded"
					className="w-6 h-6"
				/>
				Filmes
			</Link>

			<Link href="/movies" className="mx-3.5">
				<Icon icon="mingcute:down-line" className="w-6 h-6" />
				Mostrar mais
			</Link>

			<div className="h-px min-h-px w-full bg-neutral-700/70 my-2" />

			<span className="text-sm! font-medium! inline-block mx-5 mt-1">
				Mais de Youtube
			</span>

			<Link href="/movies" className="mx-3.5">
				<Icon icon="mdi:youtube" className="w-6 h-6 text-brand" />
				Youtube Premium
			</Link>

			<Link href="/movies" className="mx-3.5">
				<Icon icon="simple-icons:youtubemusic" className="w-6 h-6 text-brand" />
				Youtube Music
			</Link>

			<Link href="/movies" className="mx-3.5">
				<Icon icon="simple-icons:youtubekids" className="w-6 h-6 text-brand" />
				Youtube Kids
			</Link>
		</div>
	);
};
