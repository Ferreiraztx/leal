"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  MapPin,
  Menu,
  MessageCircle,
  Moon,
  Sun,
  X,
} from "lucide-react";
import FurnitureConfigurator from "./components/FurnitureConfigurator";

const WHATSAPP_NUMBER = "5541995727275";
const INSTAGRAM_URL = "https://www.instagram.com/lealmoveis_/";
const ENVIRONMENTS = [
  "Cozinha",
  "Closet",
  "Dormitório",
  "Sala de estar",
  "Home office",
  "Banheiro",
  "Espaço gourmet",
  "Outro",
];
const STYLES = [
  "Contemporâneo",
  "Amadeirado",
  "Minimalista",
  "Clássico",
  "Ainda estou decidindo",
];

const PROJECTS = [
  {
    name: "Cozinhas",
    detail: "O coração da casa, do seu jeito.",
    image: "/cozinha.png",
    alt: "Cozinha planejada clara com ilha central e acabamento amadeirado",
    className: "project-card--wide",
  },
  {
    name: "Closets",
    detail: "Organização com espaço para tudo.",
    image: "/closet2.jpeg",
    alt: "Closet planejado com armários iluminados e acabamento claro",
    className: "",
  },
  {
    name: "Home office",
    detail: "Um lugar que inspira novas ideias.",
    image: "/closet.jpg",
    alt: "Escritório planejado com bancada em madeira e iluminação embutida",
    className: "",
  },
];

const NAV_ITEMS = [
  { label: "Ambientes", href: "#ambientes" },
  { label: "Simulador 3D", href: "#simulador" },
  { label: "Como fazemos", href: "#processo" },
  { label: "Orçamento", href: "#orcamento" },
];

function InstagramIcon({
  size = 18,
  strokeWidth = 1.8,
}: {
  size?: number;
  strokeWidth?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.75" fill="currentColor" stroke="none" />
    </svg>
  );
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [headerVisible, setHeaderVisible] = useState(true);
  const [headerScrolled, setHeaderScrolled] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedEnvironments, setSelectedEnvironments] = useState<string[]>([]);
  const [selectedStyle, setSelectedStyle] = useState(STYLES[0]);
  const [projectDetails, setProjectDetails] = useState("");
  const heroVideoRef = useRef<HTMLVideoElement>(null);
  const simulatorEnvironmentRef = useRef<string | null>(null);

  const whatsappMessage = [
    "Olá! Vim pelo site da Leal Móveis e gostaria de conversar sobre meu projeto.",
    `Ambientes: ${selectedEnvironments.length > 0 ? selectedEnvironments.join(", ") : "a definir"}`,
    `Estilo: ${selectedStyle}`,
    `Detalhes: ${projectDetails.trim() || "a definir"}`,
  ].join("\n");
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappMessage)}`;

  useEffect(() => {
    let savedTheme: string | null = null;
    try {
      savedTheme = window.localStorage.getItem("leal-theme");
    } catch (error) {
      console.error("Não foi possível carregar o tema salvo.", error);
    }

    if (savedTheme === "light" || savedTheme === "dark") {
      document.documentElement.dataset.theme = savedTheme;
    }

    const loadingTimeout = window.setTimeout(() => setIsLoading(false), 900);
    let previousScrollY = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setHeaderScrolled(currentScrollY > 24);
      setHeaderVisible(currentScrollY < 120 || currentScrollY < previousScrollY);
      previousScrollY = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    const revealElements = document.querySelectorAll<HTMLElement>(".reveal");
    const motionPreference = window.matchMedia(
      "(prefers-reduced-motion: no-preference)",
    );
    let observer: IntersectionObserver | undefined;

    if (motionPreference.matches && "IntersectionObserver" in window) {
      document.documentElement.classList.add("motion-ready");
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer?.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.14 },
      );
      revealElements.forEach((element) => observer?.observe(element));
    }

    return () => {
      window.clearTimeout(loadingTimeout);
      window.removeEventListener("scroll", handleScroll);
      observer?.disconnect();
      document.documentElement.classList.remove("motion-ready");
    };
  }, []);

  const closeMenu = () => setMenuOpen(false);
  const toggleTheme = () => {
    const nextTheme =
      document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = nextTheme;
    try {
      window.localStorage.setItem("leal-theme", nextTheme);
    } catch (error) {
      console.error("Não foi possível salvar o tema escolhido.", error);
    }
  };

  const addFurnitureConfigurationToQuote = (
    details: string,
    environment: string,
    scrollToQuote = true,
  ) => {
    const previousEnvironment = simulatorEnvironmentRef.current;
    setSelectedEnvironments((current) => {
      const withoutPreviousSimulatorEnvironment = previousEnvironment
        ? current.filter((item) => item !== previousEnvironment)
        : current;
      return withoutPreviousSimulatorEnvironment.includes(environment)
        ? withoutPreviousSimulatorEnvironment
        : [...withoutPreviousSimulatorEnvironment, environment];
    });
    simulatorEnvironmentRef.current = environment;
    setProjectDetails((current) => {
      const additionalDetails = current
        .split("\n")
        .filter((line) => !line.startsWith("Configuração do simulador:"))
        .join("\n")
        .trim();
      return [additionalDetails, details].filter(Boolean).join("\n");
    });
    if (scrollToQuote) {
      window.setTimeout(() => {
        document.getElementById("orcamento")?.scrollIntoView({
          behavior: "smooth",
        });
      }, 0);
    }
  };

  return (
    <>
      {isLoading && (
        <div className="site-loader" role="status" aria-label="Carregando Leal Móveis">
          <Image
            className="loader-logo"
            src="/logo.jpg"
            alt=""
            width={132}
            height={132}
            priority
          />
          <span className="loader-line" aria-hidden="true"><span /></span>
          <span className="loader-caption">Carregando seu próximo projeto</span>
        </div>
      )}
      <header
        className={`site-header${headerScrolled ? " site-header--scrolled" : ""}${headerVisible ? "" : " site-header--hidden"}`}
      >
        <a
          className="brand"
          href="#inicio"
          aria-label="Leal Móveis, início"
          onClick={closeMenu}
        >
          <Image
            className="brand-logo"
            src="/logo.jpg"
            alt=""
            width={76}
            height={76}
            priority
          />
        </a>

        <nav className="desktop-nav" aria-label="Navegação principal">
          {NAV_ITEMS.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="header-actions">
          <a
            className="instagram-link"
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noreferrer"
            aria-label="Instagram da Leal Móveis"
          >
            <InstagramIcon size={17} strokeWidth={1.7} />
          </a>
          <button
            className="theme-toggle"
            type="button"
            onClick={toggleTheme}
            aria-label="Alternar entre tema claro e escuro"
            title="Alternar entre tema claro e escuro"
          >
            <Sun className="theme-toggle__sun" size={17} />
            <Moon className="theme-toggle__moon" size={17} />
          </button>
          <a
            className="button button--dark header-cta"
            href="#orcamento"
          >
            <span>Planeje seu projeto</span>
            <ArrowUpRight size={16} />
          </a>
          <button
            className="menu-toggle"
            type="button"
            aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>

        {menuOpen && (
          <nav
            className="mobile-nav"
            id="mobile-navigation"
            aria-label="Navegação móvel"
          >
            {NAV_ITEMS.map((item) => (
              <a key={item.href} href={item.href} onClick={closeMenu}>
                {item.label}
                <ArrowUpRight size={16} />
              </a>
            ))}
            <a
              className="mobile-nav__contact"
              href="#orcamento"
              onClick={closeMenu}
            >
              Monte seu projeto <ArrowUpRight size={16} />
            </a>
          </nav>
        )}
      </header>

      <main>
        <section className="hero" id="inicio">
          <div className="hero-copy">
            <p className="eyebrow hero-eyebrow">
              <span className="eyebrow-line" />
              Leal Móveis <span className="eyebrow-dot">/</span> Curitiba e
              região
            </p>
            <h1>
              Seu espaço,
              <br />
              <em>do seu jeito.</em>
            </h1>
            <p className="hero-description">
              Móveis planejados sob medida para transformar a casa em um lugar
              que tem tudo a ver com você.
            </p>
            <div className="hero-actions">
              <a
                className="button button--gold"
                href="#orcamento"
              >
                Conte seu projeto <ArrowUpRight size={17} />
              </a>
              <a className="text-link" href="#ambientes">
                Conheça nossos projetos <ArrowDown size={15} />
              </a>
            </div>
            <div className="hero-promise">
              <span className="promise-icon">
                <Check size={14} />
              </span>
              <span>100% MDF</span>
              <span className="promise-divider" />
              <span>Entrega e montagem</span>
            </div>
          </div>

          <div className="hero-visual">
            <video
              ref={heroVideoRef}
              className="hero-video"
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              onCanPlay={() => {
                const video = heroVideoRef.current;
                if (video?.paused) {
                  void video.play().catch((error: unknown) => {
                    console.error("Não foi possível iniciar o vídeo do destaque.", error);
                  });
                }
              }}
              poster="/cozinha.png"
              aria-hidden="true"
            >
              <source src="/hero-video.mp4" type="video/mp4" />
            </video>
            <div className="hero-image-shade" />
            <div className="hero-image-caption">
              <span>Feito para a sua rotina</span>
            </div>
          </div>
        </section>

        <section className="intro-section reveal" id="sobre">
          <p className="eyebrow eyebrow--muted">Um pouco mais de espaço para ser você</p>
          <div className="intro-grid">
            <h2>
              A casa muda.
              <br />
              <em>O seu jeito permanece.</em>
            </h2>
            <div className="intro-copy">
              <p>
                Cada ambiente tem um ritmo, uma história e um jeito próprio de
                funcionar. A Leal cria móveis sob medida para aproveitar cada
                canto e deixar a rotina mais leve.
              </p>
              <a className="text-link text-link--dark" href="#processo">
                Descubra nosso cuidado <ArrowRight size={16} />
              </a>
            </div>
          </div>
        </section>

        <section className="projects-section" id="ambientes">
          <div className="section-heading reveal">
            <div>
              <p className="eyebrow eyebrow--muted">Projetos Leal</p>
              <h2>
                Cada canto,
                <br />
                <em>bem pensado.</em>
              </h2>
            </div>
            <p className="section-description">
              Soluções feitas para os espaços que fazem parte da sua vida, com
              funcionalidade, acabamento e personalidade.
            </p>
          </div>

          <div className="project-grid">
            {PROJECTS.map((project) => (
              <a
                className={`project-card ${project.className} reveal`}
                href="#orcamento"
                key={project.name}
              >
                <div className="project-image-wrap">
                  <Image
                    className="project-image"
                    src={project.image}
                    alt={project.alt}
                    fill
                    sizes={
                      project.className
                        ? "(max-width: 760px) 100vw, 62vw"
                        : "(max-width: 760px) 100vw, 31vw"
                    }
                  />
                  <span className="project-arrow" aria-hidden="true">
                    <ArrowUpRight size={19} />
                  </span>
                  <div className="project-card-caption">
                    <span>{project.detail}</span>
                    <h3>{project.name}</h3>
                  </div>
                </div>
              </a>
            ))}
          </div>

          <div className="projects-bottom">
            <span>Uma ideia começa com uma boa conversa.</span>
            <a
              className="text-link text-link--dark"
              href="#orcamento"
            >
              Fale sobre o seu projeto <ArrowRight size={16} />
            </a>
          </div>
        </section>

        <FurnitureConfigurator
          onUseConfiguration={addFurnitureConfigurationToQuote}
        />

        <section className="craft-section reveal" id="processo">
          <div className="craft-image">
            <Image
              src="/home.png"
              alt="Home office planejado com bancada, armários e iluminação acolhedora"
              fill
              sizes="(max-width: 760px) 100vw, 50vw"
            />
            <span className="craft-image-label">Detalhes que fazem a diferença</span>
          </div>
          <div className="craft-copy">
            <p className="eyebrow eyebrow--light">Do primeiro papo à montagem</p>
            <h2>
              Pensado para
              <br />
              <em>caber na sua vida.</em>
            </h2>
            <p className="craft-description">
              A gente escuta o que você precisa, planeja cada detalhe e cuida
              para que o resultado faça sentido no seu dia a dia.
            </p>
            <div className="craft-points">
              <div>
                <span className="craft-point-icon"><Check size={13} /></span>
                <span>Conversa e projeto sob medida</span>
              </div>
              <div>
                <span className="craft-point-icon"><Check size={13} /></span>
                <span>Móveis 100% MDF</span>
              </div>
              <div>
                <span className="craft-point-icon"><Check size={13} /></span>
                <span>Entrega e montagem rápida</span>
              </div>
            </div>
            <a
              className="button button--outline-light"
              href="#orcamento"
            >
              Conheça nosso trabalho <ArrowUpRight size={16} />
            </a>
          </div>
        </section>

        <section className="location-strip">
          <div className="location-inner">
            <MapPin size={17} strokeWidth={1.7} />
            <p>
              <strong>Da nossa oficina para o seu lar.</strong>
              <span>Atendemos Curitiba e região.</span>
            </p>
            <a
              href="#orcamento"
              aria-label="Peça um orçamento para seu projeto"
            >
              Peça um orçamento <ArrowRight size={16} />
            </a>
          </div>
        </section>

        <section className="quote-section reveal" id="orcamento">
          <div className="quote-heading">
            <p className="eyebrow eyebrow--muted">Um orçamento com a sua cara</p>
            <h2>
              O que você tem
              <br />
              <em>em mente?</em>
            </h2>
            <p>
              Escolha os ambientes e o estilo que imagina. A gente prepara uma
              mensagem para você continuar a conversa com a Leal no WhatsApp.
            </p>
          </div>

          <div className="quote-builder">
            <div className="quote-form">
              <fieldset className="quote-fieldset">
                <legend>
                  Quais ambientes você quer planejar?
                </legend>
                <div className="quote-options quote-options--environments">
                  {ENVIRONMENTS.map((environment) => {
                    const isSelected = selectedEnvironments.includes(environment);
                    return (
                      <button
                        key={environment}
                        className={`quote-option${isSelected ? " quote-option--selected" : ""}`}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() =>
                          setSelectedEnvironments((current) =>
                            isSelected
                              ? current.filter((item) => item !== environment)
                              : [...current, environment],
                          )
                        }
                      >
                        <span className="quote-option-check">
                          {isSelected && <Check size={12} />}
                        </span>
                        {environment}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <fieldset className="quote-fieldset">
                <legend>
                  Que estilo combina com você?
                </legend>
                <div className="quote-options quote-options--styles">
                  {STYLES.map((style) => (
                    <button
                      key={style}
                      className={`quote-style${selectedStyle === style ? " quote-style--selected" : ""}`}
                      type="button"
                      aria-pressed={selectedStyle === style}
                      onClick={() => setSelectedStyle(style)}
                    >
                      {style}
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="quote-details">
                <label htmlFor="project-details">
                  Algum detalhe para contar? <small>Opcional</small>
                </label>
                <textarea
                  id="project-details"
                  value={projectDetails}
                  onChange={(event) => setProjectDetails(event.target.value)}
                  placeholder="Ex.: gosto de tons claros, preciso de mais espaço para guardar..."
                  rows={4}
                />
              </div>
            </div>

            <aside className="quote-summary">
              <p className="eyebrow eyebrow--light">Sua mensagem</p>
              <h3>Quase lá.</h3>
              <div className="quote-summary-content">
                <p>
                  <span>Ambientes</span>
                  {selectedEnvironments.length > 0
                    ? selectedEnvironments.join(", ")
                    : "A definir"}
                </p>
                <p>
                  <span>Estilo</span>
                  {selectedStyle}
                </p>
                {projectDetails.trim() && (
                  <p>
                    <span>Detalhes</span>
                    {projectDetails.trim()}
                  </p>
                )}
              </div>
              <a
                className="button button--gold quote-submit"
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle size={16} />
                Continuar no WhatsApp
                <ArrowUpRight size={16} />
              </a>
              <p className="quote-note">
                A mensagem abre pronta para você revisar e enviar.
              </p>
            </aside>
          </div>
        </section>

      </main>

      <footer className="site-footer">
        <a className="brand brand--footer" href="#inicio" aria-label="Leal Móveis, início">
          <Image
            className="brand-logo brand-logo--footer"
            src="/logo.jpg"
            alt=""
            width={72}
            height={72}
          />
        </a>
        <div className="footer-copy">
          <p>Móveis planejados sob medida, Curitiba e região</p>
          <span className="footer-credit">© {new Date().getFullYear()} Leal Móveis</span>
        </div>
        <a
          className="footer-instagram"
          href={INSTAGRAM_URL}
          target="_blank"
          rel="noreferrer"
          aria-label="Instagram da Leal Móveis"
        >
          <InstagramIcon size={17} strokeWidth={1.8} />
          <span>Instagram</span>
        </a>
      </footer>
    </>
  );
}
