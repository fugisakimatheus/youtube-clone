import { Header } from "./components/header";
import { PreviewCard } from "./components/preview-card";
import { Sidebar } from "./components/sidebar";
import { previewCards, subscribedChannels } from "./data/mock-data";

function App() {
	return (
		<>
			<Header />
			<div className="min-h-svh overflow-x-hidden">
				<Sidebar channels={subscribedChannels} />
				<div className="ml-60 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-10 p-6 pb-12 overflow-visible">
					{previewCards.map((card) => (
						<PreviewCard key={card.id} {...card} />
					))}
				</div>
			</div>
		</>
	);
}

export default App;
