import { memo } from "react";
import type { Scene, WeatherData } from "@/types/signage";
import { TextSlide } from "./TextSlide";
import { WeatherScene } from "./WeatherScene";
import { MatchaScene } from "./MatchaScene";
import { InstagramScene } from "./InstagramScene";
import { AnecdoteScene } from "./AnecdoteScene";
import { GoodNewsScene } from "./GoodNewsScene";
import { ProductsScene } from "./ProductsScene";
import { ReviewScene } from "./ReviewScene";
import { DoleScene } from "./DoleScene";
import { ChatPercheIntroScene } from "./ChatPercheIntroScene";
import { ChatPercheProgramScene } from "./ChatPercheProgramScene";
import { CarteScene } from "./CarteScene";
import { EphemeresScene } from "./EphemeresScene";
import { VedetteScene } from "./VedetteScene";
import { AujourdhuiScene } from "./AujourdhuiScene";
import { DoleAPiedScene } from "./DoleAPiedScene";
import { PlanScene } from "./PlanScene";
import { HoroscopeScene } from "./HoroscopeScene";
import { NouveautesScene } from "./NouveautesScene";
import { TheDesMaitreScene } from "./TheDesMaitreScene";
import { EphemerideScene } from "./EphemerideScene";
import { ChatPercheMaisonScene, ChatPercheProduitsScene } from "./ChatPercheMaisonScene";
import { AnnonceScene } from "./AnnonceScene";
import { ChemineeScene } from "./ChemineeScene";
import { VideoScene } from "./VideoScene";
import { ClubScene } from "./ClubScene";
import { ChatHeureuxScene } from "./ChatHeureuxScene";
import { NoelMenuScene } from "./NoelMenuScene";
import { ConseilScene } from "./ConseilScene";
import { GrainScene } from "./GrainScene";
import { EditoScene } from "./EditoScene";
import { EvieTheoryScene } from "./EvieTheoryScene";

interface SceneRendererProps {
  scene: Scene;
  weather: WeatherData | null;
  active: boolean;
}

export const SceneRenderer = memo(({ scene, weather, active }: SceneRendererProps) => {
  switch (scene.type) {
    case "café":
      return (
        <TextSlide
          bg="linear-gradient(135deg, #C4A882, #7A5030, #3A1A08)"
          bgImage="/scenes/cafe.webp"
          tag="Café de Spécialité"
          titleStart="Origine, terroir,"
          titleItalic="précision."
          body="Des cafés sélectionnés parmi les meilleurs producteurs du monde — torréfiés artisanalement, extraits avec soin."
        />
      );
    case "anecdote":
      return <AnecdoteScene anecdoteIndex={scene.anecdoteIndex ?? 0} />;
    case "goodnews":
      return <GoodNewsScene newsOffset={scene.newsOffset ?? 0} />;
    case "produits":
      return <ProductsScene productOffset={scene.productOffset ?? 0} />;
    case "chat-heureux":
      return <ChatHeureuxScene />;
    case "weather":
      return <WeatherScene weather={weather} />;
    case "épicerie":
      return (
        <TextSlide
          bg="linear-gradient(135deg, #D0C080, #907030, #382810)"
          bgImage="/scenes/epicerie.webp"
          tag="Épicerie Fine"
          titleStart="Bien manger,"
          titleItalic="bien choisir."
          body="Conserves artisanales, chocolats, condiments — sélectionnés avec la même exigence."
        />
      );
    case "matcha":
      return <MatchaScene />;
    case "nouveautes":
      return <NouveautesScene />;
    case "thedesmaitre":
      return <TheDesMaitreScene active={active} />;
    case "instagram":
      return <InstagramScene active={active} reelIndex={scene.reelIndex ?? 0} />;
    case "chatperche-intro":
      return <ChatPercheIntroScene />;
    case "chatperche-program":
      return <ChatPercheProgramScene />;
    case "review":
      return <ReviewScene />;
    case "dole":
      return <DoleScene />;
    case "carte":
      return <CarteScene />;
    case "ephemeres":
      return <EphemeresScene />;
    case "vedette":
      return <VedetteScene vedetteIndex={scene.vedetteIndex ?? 0} />;
    case "annonce":
      return <AnnonceScene annonceIndex={scene.annonceIndex ?? 0} />;
    case "aujourdhui":
      return <AujourdhuiScene weather={weather} />;
    case "dole-a-pied":
      return <DoleAPiedScene />;
    case "plan":
      return <PlanScene />;
    case "horoscope":
      return <HoroscopeScene />;
    case "ephemeride":
      return <EphemerideScene />;
    case "chatperche-maison":
      return <ChatPercheMaisonScene />;
    case "chatperche-produits":
      return <ChatPercheProduitsScene />;
    case "cheminee":
      return <ChemineeScene poster={scene.poster} />;
    case "video":
      return <VideoScene active={active} src={scene.src} poster={scene.poster} />;
    case "noel-menu":
      return <NoelMenuScene />;
    case "conseil":
      return <ConseilScene index={scene.conseilIndex ?? 0} />;
    case "grain":
      return <GrainScene />;
    case "edito":
      return <EditoScene id={scene.slide} />;
    case "club":
      return <ClubScene active={active} duration={scene.duration} />;
    case "evie-theory":
      return <EvieTheoryScene active={active} duration={scene.duration} page={scene.page} />;
    default:
      return null;
  }
});
SceneRenderer.displayName = "SceneRenderer";
