import ExternalLink from "../components/shared/ExternalLink";
import withBasePath from "../utils/functions/WithBasePath";
import BackgroundShape from "../components/shared/BackgroundShape";
import FontelloIcon from "../components/shared/FontelloIcon";
import GoToStartShape from "../components/GoToStartShape";
import useHeaderAnchor from "../utils/hooks/UseHeaderAnchor";

const CV_FILE =
	"/Gabriel_Reverso_Pereira_-_Desenvolvimento_de_Software_e_Web.pdf";

export default function Contact() {
	const contactRef = useHeaderAnchor("contact");
	return (
		<div id="contact" className="bg-slate-950">
			<section
				ref={contactRef}
				id="contact-section"
				data-aos="fade"
				className="relative w-screen pt-3 md:pt-32 pb-32"
			>
				<div className="text-base w-1/3">
					<BackgroundShape
						height="sm"
						width="md"
						rounded
						color="#016bd6"
						left={"10%"}
						top={"5%"}
						zIndex={1}
					/>
					<BackgroundShape
						height="sm"
						width="sm"
						rounded
						color="#fff"
						left={"6%"}
						top={"15%"}
						zIndex={2}
						solid={false}
					/>
					<BackgroundShape
						height="md"
						width="md"
						rounded
						color="#8101d6"
						left={"17%"}
						top={"40%"}
						zIndex={3}
					/>
					<BackgroundShape
						height="lg"
						width="lg"
						rounded
						color="#4f01d6"
						left={"-2%"}
						top={"45%"}
						zIndex={4}
					/>
				</div>
				<div
					id="contact-div"
					className="wrapper flex flex-col items-center"
				>
					<div className="w-1/2">
						<h2 className="text-center text-5xl md:text-6xl text-cyan-500 font-bold mb-10">
							Contato
						</h2>
						<p className="text-center text-2xl md:text-3xl leading-snug">
							O que está esperando? Entre já em contato e torne
							seu projeto realidade!
						</p>
						<p className="text-center text-lg md:text-xl mt-6 text-slate-300">
							<a
								href="mailto:reversogabrielpereira@gmail.com"
								className="font-bold text-purple-400 underline-offset-4 hover:underline break-all"
							>
								reversogabrielpereira@gmail.com
							</a>
						</p>
					</div>
					<div className="flex flex-col md:flex-row gap-4 mt-12 w-1/2">
						<a
							href="mailto:reversogabrielpereira@gmail.com"
							className="flex items-center justify-center gap-1 h-16 w-full rounded-xl text-xl font-bold bg-[#a33939] text-white shadow-md shadow-[#0005] hover:bg-[#802626] transition-colors"
						>
							<FontelloIcon
								name={"icon-mail-alt"}
								classStyling="text-2xl"
							/>
							E-mail
						</a>
						<ExternalLink
							href="https://www.linkedin.com/in/gabriel-reverso-pereira"
							className="flex items-center justify-center gap-1 h-16 w-full rounded-xl text-xl font-bold bg-[#0e76a8] text-white shadow-md shadow-[#0005] hover:bg-[#0f6086] transition-colors"
						>
							<FontelloIcon
								name={"icon-linkedin"}
								classStyling="text-2xl"
							/>
							LinkedIn
						</ExternalLink>
						<a
							href={withBasePath(CV_FILE)}
							download
							className="flex items-center justify-center gap-2 h-16 w-full rounded-xl text-xl font-bold bg-[#24292e] shadow-md shadow-[#0005] hover:bg-[#191d22] transition-colors"
						>
							<FontelloIcon name={"icon-download"} />
							Currículo
						</a>
					</div>
				</div>
				<div className="text-base w-1/3">
					<BackgroundShape
						height="lg"
						width="md"
						rounded
						color="#0193d6"
						left={"85%"}
						top={"10%"}
						zIndex={1}
					/>
					<BackgroundShape
						height="lg"
						width="lg"
						rounded
						color="#fff"
						left={"90%"}
						top={"40%"}
						zIndex={2}
						solid={false}
					/>
					<BackgroundShape
						height="sm"
						width="sm"
						rounded
						color="#af01d6"
						left={"75%"}
						top={"-5%"}
						zIndex={3}
					/>
					<BackgroundShape
						height="sm"
						width="md"
						rounded
						color="#fff"
						left={"73%"}
						top={"50%"}
						zIndex={4}
						solid={false}
					/>
				</div>
				<div className="to-start">
					<GoToStartShape
						height="md"
						width="sm"
						color="#8101d6"
						left={"80%"}
						top={"80%"}
						zIndex={5}
						href="#home"
					/>
				</div>
			</section>
		</div>
	);
}
