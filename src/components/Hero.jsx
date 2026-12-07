import { profile } from "../data/profile";
import { ArrowUpRight, DownloadIcon, GithubIcon, LinkedinIcon, MapPinIcon, WhatsappIcon } from "./Icons";
import Disintegrate from "./Disintegrate";
import RotatingWords from "./RotatingWords";

export default function Hero() {
  return (
    <div className="hero-pin">
      <section id="inicio" className="hero">
        <div className="hero__aurora" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div className="container hero__grid">
          <div className="hero__content hero-enter">
            {profile.available && (
              <span className="badge">
                <span className="badge__dot" />
                Disponível para novas oportunidades
              </span>
            )}
            <p className="hero__hello">Olá, eu sou</p>
            <h1 className="hero__title">{profile.name}</h1>
            <p className="hero__role">
              <span className="mono">&lt;</span>
              {profile.role}
              <span className="mono"> /&gt;</span>
            </p>
            <p className="hero__focus mono">
              <span className="muted">{"// especialista em"}</span> <RotatingWords words={profile.roles} />
            </p>
            <p className="hero__lead">{profile.headline}</p>

            <div className="hero__cta">
              <a href={`${profile.links.github}?tab=repositories`} className="btn btn--primary btn--shine" target="_blank" rel="noreferrer">
                Ver projetos <ArrowUpRight width={16} height={16} />
              </a>
              <a href={profile.resume} className="btn btn--ghost" target="_blank" rel="noreferrer">
                <DownloadIcon width={16} height={16} /> Currículo
              </a>
            </div>

            <div className="hero__meta">
              <a href={profile.links.github} target="_blank" rel="noreferrer" aria-label="GitHub" className="icon-btn">
                <GithubIcon />
              </a>
              <a href={profile.links.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="icon-btn">
                <LinkedinIcon />
              </a>
              {profile.links.whatsapp && (
                <a href={profile.links.whatsapp} target="_blank" rel="noreferrer" aria-label="WhatsApp" className="icon-btn icon-btn--whatsapp">
                  <WhatsappIcon />
                </a>
              )}
              <span className="hero__location">
                <MapPinIcon width={15} height={15} /> {profile.location}
              </span>
            </div>
          </div>
        </div>
        <Disintegrate alt={`Foto de ${profile.name} se desintegrando com o scroll`} />
        <a href="#sobre" className="scroll-cue" aria-label="Rolar para a próxima seção">
          <span />
        </a>
      </section>
    </div>
  );
}
