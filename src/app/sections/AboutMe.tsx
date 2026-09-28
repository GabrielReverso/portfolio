import ExternalLink from "../components/shared/ExternalLink";
import BackgroundShape from "../components/shared/BackgroundShape";
import FontelloIcon from "../components/shared/FontelloIcon";
import useHeaderAnchor from "../utils/hooks/UseHeaderAnchor";

export default function AboutMe() {
	const aboutRef = useHeaderAnchor("about-me", { threshold: 0.01 });
	return (
		<div className="bg-slate-950">
			<section
				ref={aboutRef}
				data-aos="fade-up"
				id="about-me"
				className="relative flex flex-row items-center justify-center w-screen"
			>
				<div className="text-xs lg:text-base w-1/3">
					<BackgroundShape
						height="md"
						width="md"
						rounded
						color="#016bd6"
						left={"10%"}
						top={"70%"}
						zIndex={1}
					/>
					<BackgroundShape
						height="lg"
						width="lg"
						rounded
						solid={false}
						color="white"
						left={"12%"}
						top={"10%"}
						zIndex={1}
					/>
					<BackgroundShape
						height="xl"
						width="xl"
						rounded
						color="#5f0b81"
						left={"3%"}
						top={"15%"}
						zIndex={1}
					/>
					<BackgroundShape
						height="sm"
						width="sm"
						rounded
						color="#053eb0"
						left={"22%"}
						top={"53%"}
						zIndex={1}
					/>
					<BackgroundShape
						height="sm"
						width="sm"
						rounded
						color="#9a01d6"
						left={"5%"}
						top={"65%"}
						zIndex={1}
					/>
					<BackgroundShape
						height="md"
						width="md"
						rounded
						solid={false}
						color="white"
						left={"-2%"}
						top={"40%"}
						zIndex={1}
					/>
				</div>
				<div
					id="about-me-div"
					className="flex flex-col py-20 md:py-40 mx-10"
				>
					<p className="text-2xl md:text-3xl mb-2 font-bold">
						Sobre mim
					</p>
					<h2 className="text-4xl md:text-5xl mb-3 text-cyan-400 font-bold">
						Gabriel Reverso Pereira
					</h2>
					<p className="text-2xl md:text-3xl mb-5 text-rose-300 font-bold">
						Ribeirão Preto, SP
					</p>
					<p className="text-lg md:text-xl my-1.5">
						Sou estudante de{" "}
						<span className="not-link text-cyan-600 font-bold">
							Engenharia da Computação
						</span>{" "}
						na{" "}
						<ExternalLink
							href="https://www.unaerp.br"
							className="text-purple-400 font-bold underline-offset-4 hover:underline"
						>
							UNAERP
						</ExternalLink>{" "}
						e formado em{" "}
						<span className="not-link text-cyan-600 font-bold">
							Técnico de Automação Industrial
						</span>
						. Tenho experiência em projetos que reforçaram minha
						paixão pelo desenvolvimento de software.
					</p>
					<p className="text-lg md:text-xl my-1.5">
						Adoro desafios e resolver problemas de forma criativa.
						Trabalho com desenvolvimento web e mobile, utilizando
						tecnologias como{" "}
						<ExternalLink
							href="https://react.dev"
							className="text-purple-400 font-bold underline-offset-4 hover:underline"
						>
							React
						</ExternalLink>
						,{" "}
						<ExternalLink
							href="https://reactnative.dev"
							className="text-purple-400 font-bold underline-offset-4 hover:underline"
						>
							React Native
						</ExternalLink>{" "}
						e{" "}
						<ExternalLink
							href="https://nextjs.org"
							className="text-purple-400 font-bold underline-offset-4 hover:underline"
						>
							Next.js
						</ExternalLink>
						, além de gostar de explorar outros frameworks para
						adquirir novos conhecimentos.
					</p>
					<p className="text-lg md:text-xl my-1.5">
						Nos momentos de lazer, me dedico a jogos e cultivo minha
						paixão por plantas carnívoras. Se quiser saber mais ou
						colaborar comigo, entre em contato pelo{" "}
						<ExternalLink
							href="https://www.linkedin.com/in/gabriel-reverso-pereira"
							className="text-purple-400 font-bold underline-offset-4 hover:underline"
						>
							LinkedIn
						</ExternalLink>{" "}
						ou{" "}
						<a
							href="mailto:reversogabrielpereira@gmail.com"
							className="text-purple-400 font-bold underline-offset-4 hover:underline"
						>
							e-mail
						</a>
						!
					</p>

					<div className="flex flex-row mt-10">
						<ExternalLink
							href="https://www.linkedin.com/in/gabriel-reverso-pereira"
							className="flex items-center justify-center h-16 w-full rounded-xl text-xl font-bold bg-[#0e76a8] text-white shadow-md shadow-[#0005] hover:bg-[#0f6086] transition-colors"
						>
							<FontelloIcon
								name={"icon-linkedin"}
								classStyling="mr-1 text-2xl"
							/>{" "}
							LinkedIn
						</ExternalLink>
						<a
							href="mailto:reversogabrielpereira@gmail.com"
							className="flex items-center justify-center h-16 w-full rounded-xl text-xl font-bold bg-[#a33939] text-white ml-4 shadow-md shadow-[#0005] hover:bg-[#802626] transition-colors"
						>
							<FontelloIcon
								name={"icon-mail-alt"}
								classStyling="mr-1 text-2xl"
							/>{" "}
							E-mail
						</a>
					</div>
				</div>
				<div className="text-base w-1/3">
					<BackgroundShape
						height="lg"
						width="md"
						rounded
						color="#016bd6"
						left={"85%"}
						top={"10%"}
						zIndex={1}
					/>
					<BackgroundShape
						height="md"
						width="md"
						rounded
						color="#9a01d6"
						left={"78%"}
						top={"65%"}
						zIndex={1}
					/>
					<BackgroundShape
						height="lg"
						width="lg"
						rounded
						solid={false}
						color="white"
						left={"70%"}
						top={"70%"}
						zIndex={1}
					/>
					<BackgroundShape
						height="md"
						width="lg"
						rounded
						color="#5f0b81"
						left={"78%"}
						top={"30%"}
						zIndex={1}
					/>
					<BackgroundShape
						height="lg"
						width="lg"
						rounded
						color="#053eb0"
						left={"90%"}
						top={"50%"}
						zIndex={1}
					/>
					<BackgroundShape
						height="md"
						width="md"
						rounded
						solid={false}
						color="white"
						left={"75%"}
						top={"20%"}
						zIndex={1}
					/>
				</div>
			</section>
		</div>
	);
}
