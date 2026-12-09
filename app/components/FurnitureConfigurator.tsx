"use client";

import type { ModelViewerElement } from "@google/model-viewer";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Smartphone } from "lucide-react";

type ModelAxis = "width" | "height" | "depth";
type ModelBounds = Record<ModelAxis, number>;
type FurnitureType =
  | "wardrobe"
  | "wardrobe-linea"
  | "wardrobe-sliding"
  | "tv-rack"
  | "kitchen"
  | "desk";
type FurnitureDefinition = {
  id: FurnitureType;
  label: string;
  description: string;
  environment: string;
  modelPath: string;
  modelBounds: ModelBounds;
  referenceAxis: ModelAxis;
  referenceCentimeters: number;
};
type FurnitureDimensions = Record<ModelAxis, number>;
type ARConfiguration = { type: FurnitureDefinition };
type ARControlCallbacks = {
  onSaveConfiguration: () => void;
  onSessionChange: (active: boolean) => void;
};
type FurnitureConfiguratorProps = {
  onUseConfiguration: (
    details: string,
    environment: string,
    scrollToQuote?: boolean,
  ) => void;
};

const FURNITURE_TYPES = [
  {
    id: "wardrobe",
    label: "Guarda-roupa branco clássico",
    description: "Armário branco com portas molduradas e puxadores dourados.",
    environment: "Closet",
    modelPath: "/models/wardrobe.glb",
    modelBounds: { width: 1.132, height: 1.9, depth: 0.512 },
    referenceAxis: "height",
    referenceCentimeters: 220,
  },
  {
    id: "wardrobe-linea",
    label: "Guarda-roupa amadeirado",
    description: "Estrutura em carvalho com painéis em tecido verde sálvia.",
    environment: "Closet",
    modelPath: "/models/wardrobe-linea-120.glb",
    modelBounds: { width: 1.23, height: 2.12, depth: 0.68 },
    referenceAxis: "height",
    referenceCentimeters: 212,
  },
  {
    id: "wardrobe-sliding",
    label: "Guarda-roupa com portas de correr",
    description: "Modelo amplo com acabamento amadeirado e detalhes grafite.",
    environment: "Closet",
    modelPath: "/models/wardrobe-sliding-door.glb",
    modelBounds: { width: 2.4, height: 2.3, depth: 0.713 },
    referenceAxis: "width",
    referenceCentimeters: 240,
  },
  {
    id: "tv-rack",
    label: "Rack de TV",
    description: "Rack de madeira clara com nicho central e portas brancas.",
    environment: "Sala de estar",
    modelPath: "/models/tv-stand.glb",
    modelBounds: { width: 1.881, height: 0.552, depth: 0.513 },
    referenceAxis: "width",
    referenceCentimeters: 180,
  },
  {
    id: "kitchen",
    label: "Balcão de cozinha",
    description: "Armário branco com gaveta, portas e bancada de pedra.",
    environment: "Cozinha",
    modelPath: "/models/kitchen-cabinet.glb",
    modelBounds: { width: 1.785, height: 1.89, depth: 1.343 },
    referenceAxis: "height",
    referenceCentimeters: 85,
  },
  {
    id: "desk",
    label: "Escrivaninha",
    description: "Mesa de madeira com gaveteiro e estrutura metálica.",
    environment: "Home office",
    modelPath: "/models/office-desk.glb",
    modelBounds: { width: 1.909, height: 0.895, depth: 0.953 },
    referenceAxis: "height",
    referenceCentimeters: 75,
  },
] as const satisfies readonly FurnitureDefinition[];

function getModelScale(furniture: FurnitureDefinition) {
  return (
    furniture.referenceCentimeters /
    100 /
    furniture.modelBounds[furniture.referenceAxis]
  );
}

function getFurnitureDimensions(furniture: FurnitureDefinition): FurnitureDimensions {
  const scale = getModelScale(furniture);
  return {
    width: Math.round(furniture.modelBounds.width * scale * 100),
    height: Math.round(furniture.modelBounds.height * scale * 100),
    depth: Math.round(furniture.modelBounds.depth * scale * 100),
  };
}

function updateDimensionHotspots(
  viewer: ModelViewerElement,
  furniture: FurnitureDefinition,
  center: { x: number; y: number; z: number },
) {
  const scale = getModelScale(furniture);
  const dimensions = getFurnitureDimensions(furniture);
  const width = furniture.modelBounds.width * scale;
  const height = furniture.modelBounds.height * scale;
  const depth = furniture.modelBounds.depth * scale;
  const frontZ = center.z + depth / 2 + 0.04;
  const labelY = center.y - height / 2 + Math.min(0.12, height * 0.12);
  const sideX = center.x + width / 2 - Math.min(0.18, width * 0.14);
  const hotspots = [
    {
      slot: "hotspot-width",
      label: "Largura",
      value: dimensions.width,
      position: `${center.x.toFixed(3)}m ${labelY.toFixed(3)}m ${frontZ.toFixed(3)}m`,
    },
    {
      slot: "hotspot-height",
      label: "Altura",
      value: dimensions.height,
      position: `${sideX.toFixed(3)}m ${center.y.toFixed(3)}m ${frontZ.toFixed(3)}m`,
    },
    {
      slot: "hotspot-depth",
      label: "Profundidade",
      value: dimensions.depth,
      position: `${sideX.toFixed(3)}m ${(labelY + Math.min(0.28, height * 0.2)).toFixed(3)}m ${frontZ.toFixed(3)}m`,
    },
  ];

  viewer
    .querySelectorAll(".furniture-dimension-hotspot")
    .forEach((hotspot) => hotspot.remove());
  hotspots.forEach(({ slot, label, value, position }) => {
    const hotspot = document.createElement("span");
    hotspot.slot = slot;
    hotspot.className = "furniture-dimension-hotspot";
    hotspot.setAttribute("data-position", position);
    hotspot.setAttribute("data-normal", "0m 0m 1m");
    hotspot.setAttribute("data-visibility-attribute", "visible");
    hotspot.setAttribute("aria-label", `${label}: ${value} centímetros`);
    hotspot.setAttribute("role", "note");
    hotspot.textContent = `${label} ${value} cm`;
    viewer.append(hotspot);
  });
}

function createModelViewer(
  container: HTMLDivElement,
  callbacks: ARControlCallbacks,
) {
  const viewer = document.createElement("model-viewer") as ModelViewerElement;
  viewer.setAttribute("camera-controls", "");
  viewer.setAttribute("touch-action", "pan-y");
  viewer.setAttribute("ar", "");
  viewer.setAttribute("ar-modes", "webxr scene-viewer quick-look");
  viewer.setAttribute("ar-scale", "fixed");
  viewer.setAttribute("loading", "eager");
  viewer.setAttribute("shadow-intensity", "1");
  viewer.setAttribute("environment-image", "neutral");
  viewer.setAttribute("interaction-prompt", "none");

  const arButton = document.createElement("button");
  arButton.slot = "ar-button";
  arButton.className = "furniture-ar-button";
  arButton.type = "button";
  arButton.innerHTML =
    '<span class="furniture-ar-button__icon"></span> Ver no meu espaço';

  const arControls = document.createElement("div");
  arControls.className = "furniture-ar-controls";
  arControls.setAttribute("aria-label", "Salvar o modelo e as medidas no orçamento");
  const controlsTitle = document.createElement("strong");
  controlsTitle.className = "furniture-ar-controls__title";
  controlsTitle.textContent = "Modelo e medidas de referência";

  const saveButton = document.createElement("button");
  saveButton.className = "furniture-ar-controls__save";
  saveButton.type = "button";
  saveButton.textContent = "Salvar modelo e medidas";
  const saveStatus = document.createElement("p");
  saveStatus.className = "furniture-ar-controls__status";
  saveStatus.setAttribute("aria-live", "polite");
  saveButton.addEventListener("click", () => {
    callbacks.onSaveConfiguration();
    saveStatus.textContent = "Modelo e medidas enviados ao orçamento.";
  });

  arControls.append(controlsTitle, saveButton, saveStatus);
  viewer.addEventListener("ar-status", (event) => {
    const status = (event as CustomEvent<{ status: string }>).detail.status;
    const sessionActive = status === "session-started" || status === "object-placed";
    callbacks.onSessionChange(sessionActive);

    if (status === "session-started") {
      saveStatus.textContent = "";
    }
  });

  viewer.append(arButton, arControls);
  container.replaceChildren(viewer);

  return viewer;
}

export default function FurnitureConfigurator({
  onUseConfiguration,
}: FurnitureConfiguratorProps) {
  const [furnitureType, setFurnitureType] = useState<FurnitureType>("wardrobe");
  const [viewerReady, setViewerReady] = useState(false);
  const [modelLoading, setModelLoading] = useState(true);
  const [arSupported, setArSupported] = useState<boolean | null>(null);
  const [arSessionActive, setArSessionActive] = useState(false);
  const [modelError, setModelError] = useState(false);
  const viewerContainerRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<ModelViewerElement | null>(null);
  const selectedFurniture =
    FURNITURE_TYPES.find((item) => item.id === furnitureType) ?? FURNITURE_TYPES[0];
  const configurationRef = useRef<ARConfiguration>({
    type: selectedFurniture,
  });
  const saveConfigurationHandlerRef = useRef<() => void>(() => {});

  useEffect(() => {
    configurationRef.current = { type: selectedFurniture };
  }, [selectedFurniture]);

  useEffect(() => {
    let active = true;
    let viewer: ModelViewerElement | null = null;
    const handleLoad = () => {
      if (active && viewer) {
        const center = viewer.getBoundingBoxCenter();
        viewer.setAttribute(
          "camera-target",
          `${center.x.toFixed(3)}m ${center.y.toFixed(3)}m ${center.z.toFixed(3)}m`,
        );
        updateDimensionHotspots(viewer, configurationRef.current.type, center);
        setArSupported(viewer.canActivateAR);
        setModelLoading(false);
      }
    };
    const handleError = (event: Event) => {
      if (active) {
        console.error("Não foi possível carregar o modelo 3D.", event);
        setModelError(true);
        setModelLoading(false);
      }
    };

    import("@google/model-viewer")
      .then(() => {
        if (!active || !viewerContainerRef.current) return;
        viewer = createModelViewer(viewerContainerRef.current, {
          onSaveConfiguration: () => saveConfigurationHandlerRef.current(),
          onSessionChange: setArSessionActive,
        });
        viewerRef.current = viewer;
        viewer.addEventListener("load", handleLoad);
        viewer.addEventListener("error", handleError);
        setViewerReady(true);
      })
      .catch((error: unknown) => {
        console.error("Não foi possível iniciar o visualizador 3D.", error);
        setModelError(true);
        setModelLoading(false);
      });

    return () => {
      active = false;
      viewer?.removeEventListener("load", handleLoad);
      viewer?.removeEventListener("error", handleError);
      viewer?.remove();
      viewerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!viewerReady || !viewerRef.current) return;

    const viewer = viewerRef.current;
    setModelLoading(true);
    setModelError(false);
    setArSupported(null);
    const dimensions = getFurnitureDimensions(selectedFurniture);
    const cameraDistance = Math.max(
      (dimensions.height / 100) * 2.2,
      (dimensions.width / 100) * 1.8,
      (dimensions.depth / 100) * 3,
    );
    viewer.setAttribute("alt", `Visualização 3D de ${selectedFurniture.label}`);
    viewer.setAttribute("camera-target", "0m 0m 0m");
    viewer.setAttribute("camera-orbit", `35deg 72deg ${cameraDistance.toFixed(2)}m`);
    viewer
      .querySelectorAll(".furniture-dimension-hotspot")
      .forEach((hotspot) => hotspot.remove());
    viewer.src = selectedFurniture.modelPath;
  }, [selectedFurniture, viewerReady]);

  const chooseFurniture = (item: FurnitureDefinition) => {
    configurationRef.current = { type: item };
    setFurnitureType(item.id);
  };

  const applyConfigurationToQuote = useCallback(
    (scrollToQuote = true, configuration: ARConfiguration = configurationRef.current) => {
      const dimensions = getFurnitureDimensions(configuration.type);
      const details = [
        `Modelo 3D de referência: ${configuration.type.label}`,
        `acabamento de referência: ${configuration.type.description}`,
        `medidas aproximadas ${dimensions.width} × ${dimensions.height} × ${dimensions.depth} cm`,
        "cores e detalhes de acabamento devem ser definidos no projeto",
      ].join("; ");
      onUseConfiguration(details, configuration.type.environment, scrollToQuote);
    },
    [onUseConfiguration],
  );

  useEffect(() => {
    saveConfigurationHandlerRef.current = () =>
      applyConfigurationToQuote(false, configurationRef.current);
  }, [applyConfigurationToQuote]);

  const dimensions = getFurnitureDimensions(selectedFurniture);

  return (
    <section className="furniture-section" id="simulador">
      <div className="furniture-section__heading">
        <p className="eyebrow eyebrow--muted">Explore móveis em 3D</p>
        <h2>
          Escolha um modelo,
          <br />
          <em>veja no seu espaço.</em>
        </h2>
        <p>
          Explore modelos de móveis prontos e gire para ver os detalhes. No
          celular compatível, visualize cada modelo no seu ambiente.
        </p>
      </div>

      <div className="furniture-type-picker" role="group" aria-label="Tipo de móvel">
        {FURNITURE_TYPES.map((item) => (
          <button
            aria-pressed={furnitureType === item.id}
            className={`furniture-type-choice${furnitureType === item.id ? " furniture-type-choice--selected" : ""}`}
            disabled={arSessionActive}
            key={item.id}
            onClick={() => chooseFurniture(item)}
            type="button"
          >
            <strong>{item.label}</strong>
            <span>{item.description}</span>
          </button>
        ))}
      </div>

      <div className="furniture-configurator">
        <div className="furniture-preview">
          <div className="furniture-preview__label">
            <span className="furniture-preview__status" />
            MODELO 3D INTERATIVO
          </div>
          <div className="furniture-viewer" ref={viewerContainerRef} />
          {modelLoading && (
            <div className="furniture-preview__loading" role="status">
              Preparando seu modelo 3D...
            </div>
          )}
          {modelError && (
            <div className="furniture-preview__error" role="alert">
              Não foi possível carregar o modelo 3D. Atualize a página para tentar novamente.
            </div>
          )}
          <p className="furniture-preview__hint">
            Arraste para girar · Cotas acompanham o móvel
          </p>
        </div>

        <div className="furniture-controls">
          <div className="furniture-controls__intro">
            <span>MODELO 3D PRONTO</span>
            <h3>{selectedFurniture.label}</h3>
            <p className="furniture-model-description">
              {selectedFurniture.description}
            </p>
          </div>

          <div className="furniture-measurement-summary">
            <span>Medidas do modelo</span>
            <strong>
              {dimensions.width} × {dimensions.height} × {dimensions.depth} cm
            </strong>
          </div>
          <p className="furniture-disclaimer">
            Cores, portas e acessórios são fixos no arquivo 3D; personalizações
            são combinadas no orçamento.
          </p>

          {arSupported === false && (
            <p className="furniture-ar-note">
              <Smartphone size={15} />
              A visualização na câmera requer um celular e navegador
              compatíveis e conexão segura (HTTPS).
            </p>
          )}
          {arSupported && (
            <p className="furniture-ar-note">
              <Smartphone size={15} />
              Na câmera, veja o modelo em escala e salve as medidas no orçamento.
            </p>
          )}
          <button
            className="button button--gold furniture-quote-button"
            onClick={() => applyConfigurationToQuote()}
            type="button"
          >
            Levar modelo para o orçamento <ArrowRight size={16} />
          </button>
          <p className="furniture-disclaimer">
            Modelos 3D de referência, não digitalizações de móveis específicos.
            Medidas e personalizações devem ser confirmadas com a equipe Leal.
          </p>
        </div>
      </div>
    </section>
  );
}
