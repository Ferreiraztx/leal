"use client";

import type { ModelViewerElement } from "@google/model-viewer";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Smartphone } from "lucide-react";

const FURNITURE_TYPES = [
  {
    id: "wardrobe",
    label: "Guarda-roupa",
    description: "Armário para quarto e closet",
    environment: "Closet",
    width: { min: 100, max: 300, initial: 160 },
    height: { min: 180, max: 280, initial: 220 },
    depth: { min: 45, max: 80, initial: 60 },
    drawers: [0, 2, 4],
  },
  {
    id: "tv-rack",
    label: "Rack de TV",
    description: "Rack com nicho central",
    environment: "Sala de estar",
    width: { min: 100, max: 300, initial: 180 },
    height: { min: 35, max: 80, initial: 55 },
    depth: { min: 30, max: 60, initial: 40 },
    drawers: [0, 1, 2],
  },
  {
    id: "kitchen",
    label: "Balcão de cozinha",
    description: "Armário baixo com bancada",
    environment: "Cozinha",
    width: { min: 60, max: 240, initial: 160 },
    height: { min: 70, max: 100, initial: 85 },
    depth: { min: 45, max: 70, initial: 60 },
    drawers: [0, 2, 3],
  },
  {
    id: "desk",
    label: "Escrivaninha",
    description: "Mesa de trabalho com gavetas",
    environment: "Home office",
    width: { min: 80, max: 220, initial: 140 },
    height: { min: 70, max: 85, initial: 75 },
    depth: { min: 45, max: 90, initial: 60 },
    drawers: [0, 1, 2],
  },
] as const;

const FINISHES = [
  { name: "Carvalho natural", color: "#b7895f" },
  { name: "Nogueira", color: "#76513d" },
  { name: "Branco areia", color: "#d8cbb5" },
  { name: "Grafite", color: "#68645f" },
] as const;

type FurnitureType = (typeof FURNITURE_TYPES)[number]["id"];
type FurnitureDefinition = (typeof FURNITURE_TYPES)[number];
type Finish = (typeof FINISHES)[number];
type DoorStyle = "hinged" | "sliding";
type MirrorStyle = "none" | "one" | "both";
type HandleStyle = "metal" | "cove";

type FurnitureConfiguration = {
  type: FurnitureDefinition;
  width: number;
  height: number;
  depth: number;
  finish: Finish;
  doorStyle: DoorStyle;
  mirrorStyle: MirrorStyle;
  drawerCount: number;
  handleStyle: HandleStyle;
};

type FurnitureConfiguratorProps = {
  onUseConfiguration: (details: string, environment: string) => void;
};

function createFurnitureScene(
  THREE: typeof import("three"),
  config: FurnitureConfiguration,
) {
  const {
    type,
    width,
    height,
    depth,
    finish,
    doorStyle,
    mirrorStyle,
    drawerCount,
    handleStyle,
  } = config;
  const scene = new THREE.Scene();
  const widthMeters = width / 100;
  const heightMeters = height / 100;
  const depthMeters = depth / 100;
  const board = 0.018;
  const baseHeight =
    type.id === "wardrobe" ? 0.09 : type.id === "kitchen" ? 0.12 : 0.08;
  const carcassDepth = depthMeters - board;
  const carcassCenterZ = -board / 2;
  const finishMaterial = new THREE.MeshStandardMaterial({
    color: finish.color,
    roughness: 0.74,
  });
  const interiorMaterial = new THREE.MeshStandardMaterial({
    color: finish.name === "Grafite" ? "#514d49" : "#b9ad9c",
    roughness: 0.82,
  });
  const mirrorMaterial = new THREE.MeshStandardMaterial({
    color: "#bdc5c6",
    metalness: 0.78,
    roughness: 0.16,
  });
  const handleMaterial = new THREE.MeshStandardMaterial({
    color: "#8e877e",
    metalness: 0.72,
    roughness: 0.32,
  });

  const addPanel = (
    name: string,
    material: InstanceType<typeof THREE.MeshStandardMaterial>,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.name = name;
    mesh.position.set(x, y, z);
    scene.add(mesh);
  };

  const addDoorHandle = (x: number, y: number, frontZ: number, vertical: boolean) => {
    if (handleStyle === "metal") {
      addPanel(
        "Puxador metálico",
        handleMaterial,
        x,
        y,
        frontZ - 0.0045,
        vertical ? 0.009 : 0.15,
        vertical ? 0.16 : 0.009,
        0.009,
      );
      return;
    }

    addPanel(
      "Cava usinada",
      interiorMaterial,
      x,
      y,
      frontZ - 0.0015,
      vertical ? 0.007 : 0.12,
      vertical ? 0.12 : 0.004,
      0.003,
    );
  };

  const addDrawerFront = (
    name: string,
    x: number,
    y: number,
    z: number,
    frontWidth: number,
    frontHeight: number,
  ) => {
    addPanel(name, finishMaterial, x, y, z, frontWidth, frontHeight, board);
    addDoorHandle(
      x,
      y + frontHeight * 0.31,
      z + board / 2,
      false,
    );
  };

  const addDoor = (
    name: string,
    x: number,
    y: number,
    z: number,
    doorWidth: number,
    doorHeight: number,
    side: number,
  ) => {
    addPanel(name, finishMaterial, x, y, z, doorWidth, doorHeight, board);
    const doorFront = z + board / 2;
    const isMirrored =
      type.id === "wardrobe" &&
      (mirrorStyle === "both" || (mirrorStyle === "one" && side === 0));

    if (isMirrored) {
      const glassWidth = doorWidth * 0.68;
      const glassHeight = doorHeight * 0.8;
      const glassThickness = 0.006;
      addPanel(
        `Espelho da porta ${side + 1}`,
        mirrorMaterial,
        x,
        y,
        doorFront - glassThickness / 2,
        glassWidth,
        glassHeight,
        glassThickness,
      );
    }

    const handleX =
      doorStyle === "sliding"
        ? x + (side === 0 ? -doorWidth * 0.4 : doorWidth * 0.4)
        : x + (side === 0 ? doorWidth * 0.42 : -doorWidth * 0.42);
    addDoorHandle(handleX, y, doorFront, true);
  };

  const addCabinetShell = () => {
    const sideHeight = heightMeters - baseHeight;
    const sideCenterY = baseHeight + sideHeight / 2;
    const sideX = widthMeters / 2 - board / 2;

    addPanel(
      "Lateral esquerda",
      finishMaterial,
      -sideX,
      sideCenterY,
      carcassCenterZ,
      board,
      sideHeight,
      carcassDepth,
    );
    addPanel(
      "Lateral direita",
      finishMaterial,
      sideX,
      sideCenterY,
      carcassCenterZ,
      board,
      sideHeight,
      carcassDepth,
    );
    addPanel(
      "Base",
      finishMaterial,
      0,
      baseHeight / 2,
      carcassCenterZ,
      widthMeters - board * 2,
      baseHeight,
      carcassDepth,
    );
    addPanel(
      "Tampo",
      finishMaterial,
      0,
      heightMeters - board / 2,
      carcassCenterZ,
      widthMeters,
      board,
      carcassDepth,
    );
    addPanel(
      "Fundo",
      interiorMaterial,
      0,
      (heightMeters + baseHeight) / 2,
      -depthMeters / 2 + board / 2,
      widthMeters - board * 2,
      sideHeight - board * 2,
      board,
    );
  };

  const addDrawerStack = (
    x: number,
    drawerWidth: number,
    count: number,
    placement: "bottom" | "top",
    availableHeight: number,
  ) => {
    if (count === 0) return 0;
    const stackHeight = Math.min(
      count * 0.16 + (count + 1) * 0.008,
      availableHeight * 0.46,
    );
    const gap = 0.008;
    const frontHeight = (stackHeight - gap * (count + 1)) / count;
    const frontZ = depthMeters / 2 - board / 2;

    for (let index = 0; index < count; index += 1) {
      const fromBottom = gap + index * (frontHeight + gap);
      const y =
        placement === "bottom"
          ? baseHeight + fromBottom + frontHeight / 2
          : heightMeters - board - fromBottom - frontHeight / 2;
      addDrawerFront(
        `Frente da gaveta ${index + 1}`,
        x,
        y,
        frontZ,
        drawerWidth,
        frontHeight,
      );
    }

    return stackHeight;
  };

  if (type.id === "desk") {
    const topThickness = 0.035;
    const legWidth = 0.045;
    const legHeight = heightMeters - topThickness;
    const legX = widthMeters / 2 - legWidth / 2;
    const legMaterial = finishMaterial;

    addPanel(
      "Tampo da escrivaninha",
      finishMaterial,
      0,
      heightMeters - topThickness / 2,
      0,
      widthMeters,
      topThickness,
      depthMeters,
    );
    addPanel(
      "Pé esquerdo",
      legMaterial,
      -legX,
      legHeight / 2,
      0,
      legWidth,
      legHeight,
      depthMeters,
    );
    addPanel(
      "Pé direito",
      legMaterial,
      legX,
      legHeight / 2,
      0,
      legWidth,
      legHeight,
      depthMeters,
    );

    if (drawerCount > 0) {
      const moduleWidth = Math.min(0.38, widthMeters * 0.34);
      const frontHeight = 0.12;
      const gap = 0.008;
      const moduleX = -widthMeters / 2 + legWidth + moduleWidth / 2;
      for (let index = 0; index < drawerCount; index += 1) {
        const y =
          heightMeters -
          topThickness -
          (index + 0.5) * (frontHeight + gap);
        addDrawerFront(
          `Frente da gaveta ${index + 1}`,
          moduleX,
          y,
          depthMeters / 2 - board / 2,
          moduleWidth,
          frontHeight,
        );
      }
    }

    return scene;
  }

  addCabinetShell();

  if (type.id === "tv-rack") {
    const nicheWidth = widthMeters * 0.34;
    const sideDoorWidth = (widthMeters - nicheWidth - board * 4) / 2;
    const sideDoorX = nicheWidth / 2 + board + sideDoorWidth / 2;
    const doorBottom = baseHeight + board;
    const doorTop = heightMeters - board;
    const doorHeight = doorTop - doorBottom;
    const doorY = (doorTop + doorBottom) / 2;
    const doorZ = depthMeters / 2 - board / 2;

    addDoor("Porta lateral esquerda", -sideDoorX, doorY, doorZ, sideDoorWidth, doorHeight, 0);
    addDoor("Porta lateral direita", sideDoorX, doorY, doorZ, sideDoorWidth, doorHeight, 1);

    if (drawerCount > 0) {
      addDrawerStack(
        0,
        nicheWidth - board * 2,
        drawerCount,
        "bottom",
        heightMeters - baseHeight - board * 2,
      );
    } else {
      const shelfWidth = nicheWidth - board * 2;
      const shelfHeight = board;
      const shelfDepth = depthMeters * 0.72;
      const shelfY = baseHeight + (heightMeters - baseHeight) * 0.48;
      addPanel(
        "Prateleira do nicho",
        finishMaterial,
        0,
        shelfY,
        depthMeters / 2 - shelfDepth / 2 - board,
        shelfWidth,
        shelfHeight,
        shelfDepth,
      );
    }

    return scene;
  }

  const availableHeight = heightMeters - baseHeight - board * 2;
  const drawerPlacement = type.id === "kitchen" ? "top" : "bottom";
  const drawerWidth = widthMeters - board * 3;
  const drawerStackHeight = addDrawerStack(
    0,
    drawerWidth,
    drawerCount,
    drawerPlacement,
    availableHeight,
  );
  const doorBottom =
    baseHeight + board + (drawerPlacement === "bottom" ? drawerStackHeight : 0);
  const doorTop =
    heightMeters -
    board -
    (drawerPlacement === "top" ? drawerStackHeight : 0);
  const doorHeight = doorTop - doorBottom;
  const doorY = (doorTop + doorBottom) / 2;
  const doorZ = depthMeters / 2 - board / 2;

  if (doorStyle === "sliding" && type.id === "wardrobe") {
    const doorWidth = widthMeters / 2;
    addDoor(
      "Porta de correr esquerda",
      -widthMeters / 4,
      doorY,
      doorZ - board,
      doorWidth,
      doorHeight,
      0,
    );
    addDoor(
      "Porta de correr direita",
      widthMeters / 4,
      doorY,
      doorZ,
      doorWidth,
      doorHeight,
      1,
    );
  } else {
    const doorWidth = (widthMeters - board * 3) / 2;
    const doorOffsetX = doorWidth / 2 + board / 2;
    addDoor("Porta esquerda", -doorOffsetX, doorY, doorZ, doorWidth, doorHeight, 0);
    addDoor("Porta direita", doorOffsetX, doorY, doorZ, doorWidth, doorHeight, 1);
  }

  return scene;
}

function createModelViewer(container: HTMLDivElement, furnitureLabel: string) {
  const viewer = document.createElement("model-viewer") as ModelViewerElement;
  viewer.setAttribute("camera-controls", "");
  viewer.setAttribute("touch-action", "pan-y");
  viewer.setAttribute("ar", "");
  viewer.setAttribute("ar-modes", "webxr scene-viewer quick-look");
  viewer.setAttribute("shadow-intensity", "1");
  viewer.setAttribute("environment-image", "neutral");
  viewer.setAttribute("interaction-prompt", "none");
  viewer.setAttribute("alt", `Visualização 3D de ${furnitureLabel}`);

  const arButton = document.createElement("button");
  arButton.slot = "ar-button";
  arButton.className = "furniture-ar-button";
  arButton.type = "button";
  arButton.innerHTML = '<span class="furniture-ar-button__icon"></span> Ver no meu espaço';
  viewer.append(arButton);
  container.replaceChildren(viewer);

  return viewer;
}

function updateDimensionHotspots(
  viewer: ModelViewerElement,
  width: number,
  height: number,
  depth: number,
) {
  const widthMeters = width / 100;
  const heightMeters = height / 100;
  const depthMeters = depth / 100;
  const frontZ = depthMeters / 2 + 0.04;
  const labelY = Math.min(0.12, heightMeters * 0.12);
  const sideX = widthMeters / 2 - Math.min(0.18, widthMeters * 0.14);
  const dimensions = [
    {
      slot: "hotspot-width",
      label: "Largura",
      value: width,
      position: `0m ${labelY.toFixed(3)}m ${frontZ.toFixed(3)}m`,
    },
    {
      slot: "hotspot-height",
      label: "Altura",
      value: height,
      position: `${sideX.toFixed(3)}m ${(heightMeters / 2).toFixed(3)}m ${frontZ.toFixed(3)}m`,
    },
    {
      slot: "hotspot-depth",
      label: "Profundidade",
      value: depth,
      position: `${sideX.toFixed(3)}m ${(labelY + Math.min(0.28, heightMeters * 0.2)).toFixed(3)}m ${frontZ.toFixed(3)}m`,
    },
  ];

  viewer
    .querySelectorAll(".furniture-dimension-hotspot")
    .forEach((hotspot) => hotspot.remove());
  dimensions.forEach(({ slot, label, value, position }) => {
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

function DimensionControl({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  const numberInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (
      numberInputRef.current &&
      document.activeElement !== numberInputRef.current
    ) {
      numberInputRef.current.value = String(value);
    }
  }, [value]);

  const commitInput = () => {
    if (!numberInputRef.current) return;
    const parsedValue = Number(numberInputRef.current.value);
    const nextValue = Math.min(
      max,
      Math.max(min, Number.isFinite(parsedValue) ? Math.round(parsedValue) : value),
    );
    numberInputRef.current.value = String(nextValue);
    onChange(nextValue);
  };

  return (
    <div className="furniture-dimension">
      <label className="furniture-dimension__top">
        <span>{label}</span>
        <span className="furniture-dimension__input-wrap">
          <input
            type="number"
            min={min}
            max={max}
            step={1}
            defaultValue={value}
            ref={numberInputRef}
            onBlur={commitInput}
            onChange={(event) => {
              const rawValue = event.currentTarget.value;
              if (!rawValue) return;
              const parsedValue = Number(rawValue);
              if (
                Number.isFinite(parsedValue) &&
                parsedValue >= min &&
                parsedValue <= max
              ) {
                onChange(Math.round(parsedValue));
              }
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.currentTarget.blur();
              }
            }}
            aria-label={`${label} em centímetros`}
          />
          <span>cm</span>
        </span>
      </label>
      <input
        type="range"
        min={min}
        max={max}
        step={1}
        value={value}
        onChange={(event) => onChange(Number(event.currentTarget.value))}
        aria-label={`Ajustar ${label.toLowerCase()}`}
      />
      <span className="furniture-dimension__bounds" aria-hidden="true">
        <span>{min} cm</span>
        <span>{max} cm</span>
      </span>
    </div>
  );
}

export default function FurnitureConfigurator({
  onUseConfiguration,
}: FurnitureConfiguratorProps) {
  const [furnitureType, setFurnitureType] = useState<FurnitureType>("wardrobe");
  const [width, setWidth] = useState(160);
  const [height, setHeight] = useState(220);
  const [depth, setDepth] = useState(60);
  const [finish, setFinish] = useState<Finish>(FINISHES[0]);
  const [doorStyle, setDoorStyle] = useState<DoorStyle>("hinged");
  const [mirrorStyle, setMirrorStyle] = useState<MirrorStyle>("none");
  const [drawerCount, setDrawerCount] = useState(0);
  const [handleStyle, setHandleStyle] = useState<HandleStyle>("metal");
  const [viewerReady, setViewerReady] = useState(false);
  const [modelLoading, setModelLoading] = useState(true);
  const [arSupported, setArSupported] = useState<boolean | null>(null);
  const [modelError, setModelError] = useState(false);
  const viewerContainerRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<ModelViewerElement | null>(null);
  const modelUrlsRef = useRef<string[]>([]);
  const selectedFurniture =
    FURNITURE_TYPES.find((item) => item.id === furnitureType) ?? FURNITURE_TYPES[0];
  const supportsDoors = furnitureType !== "desk";
  const supportsMirror = furnitureType === "wardrobe";

  useEffect(() => {
    let active = true;
    let viewer: ModelViewerElement | null = null;
    const handleLoad = () => {
      if (active && viewer) setArSupported(viewer.canActivateAR);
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
        viewer = createModelViewer(viewerContainerRef.current, "móvel planejado");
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
      modelUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      modelUrlsRef.current = [];
    };
  }, []);

  useEffect(() => {
    if (!viewerReady) return;

    let cancelled = false;
    const timeout = window.setTimeout(async () => {
      setModelLoading(true);
      setModelError(false);
      setArSupported(null);

      try {
        const [THREE, { GLTFExporter }] = await Promise.all([
          import("three"),
          import("three/addons/exporters/GLTFExporter.js"),
        ]);
        const scene = createFurnitureScene(THREE, {
          type: selectedFurniture,
          width,
          height,
          depth,
          finish,
          doorStyle,
          mirrorStyle,
          drawerCount,
          handleStyle,
        });
        const exporter = new GLTFExporter();
        const result = await exporter.parseAsync(scene, { binary: true });

        scene.traverse((object) => {
          if (object instanceof THREE.Mesh) {
            object.geometry.dispose();
            if (Array.isArray(object.material)) {
              object.material.forEach((material) => material.dispose());
            } else {
              object.material.dispose();
            }
          }
        });

        if (!(result instanceof ArrayBuffer)) {
          throw new Error("O modelo 3D não foi exportado no formato esperado.");
        }
        if (cancelled || !viewerRef.current) return;

        const modelUrl = URL.createObjectURL(
          new Blob([result], { type: "model/gltf-binary" }),
        );
        modelUrlsRef.current.push(modelUrl);

        const cameraDistance = Math.max(
          (height / 100) * 2.2,
          (width / 100) * 1.8,
          (depth / 100) * 3,
        );
        const viewer = viewerRef.current;
        viewer.setAttribute("alt", `Visualização 3D de ${selectedFurniture.label}`);
        viewer.setAttribute("camera-target", `0m ${(height / 200).toFixed(2)}m 0m`);
        viewer.setAttribute("camera-orbit", `35deg 72deg ${cameraDistance.toFixed(2)}m`);
        updateDimensionHotspots(viewer, width, height, depth);
        viewer.src = modelUrl;
        setModelLoading(false);
      } catch (error) {
        if (!cancelled) {
          console.error("Não foi possível gerar o modelo 3D.", error);
          setModelError(true);
          setModelLoading(false);
        }
      }
    }, 180);

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
    };
  }, [
    depth,
    doorStyle,
    drawerCount,
    finish,
    handleStyle,
    height,
    mirrorStyle,
    selectedFurniture,
    viewerReady,
    width,
  ]);

  const chooseFurniture = (item: FurnitureDefinition) => {
    setFurnitureType(item.id);
    setWidth(item.width.initial);
    setHeight(item.height.initial);
    setDepth(item.depth.initial);
    setDoorStyle("hinged");
    setMirrorStyle("none");
    setDrawerCount(0);
  };

  const useConfiguration = () => {
    const details = [
      `Configuração do simulador: ${selectedFurniture.label}`,
      `medidas ${width} × ${height} × ${depth} cm`,
      `acabamento ${finish.name}`,
      supportsDoors
        ? `portas ${furnitureType === "wardrobe" && doorStyle === "sliding" ? "de correr" : "de abrir"}`
        : "sem portas",
      supportsMirror
        ? `espelho ${mirrorStyle === "none" ? "não" : mirrorStyle === "one" ? "em uma porta" : "nas duas portas"}`
        : "",
      drawerCount > 0 ? `${drawerCount} gaveta(s)` : "sem gavetas",
      `puxadores ${handleStyle === "metal" ? "metálicos" : "cava discreta"}`,
      "visualização 3D ilustrativa.",
    ]
      .filter(Boolean)
      .join("; ");
    onUseConfiguration(details, selectedFurniture.environment);
  };

  return (
    <section className="furniture-section" id="simulador">
      <div className="furniture-section__heading">
        <p className="eyebrow eyebrow--muted">Experimente antes de planejar</p>
        <h2>
          Desenhe do seu jeito,
          <br />
          <em>veja em 3D.</em>
        </h2>
        <p>
          Escolha um tipo de móvel, ajuste as medidas e personalize portas,
          espelhos, gavetas e acabamentos. No celular compatível, veja o modelo
          no seu espaço.
        </p>
      </div>

      <div className="furniture-type-picker" role="group" aria-label="Tipo de móvel">
        {FURNITURE_TYPES.map((item) => (
          <button
            aria-pressed={furnitureType === item.id}
            className={`furniture-type-choice${furnitureType === item.id ? " furniture-type-choice--selected" : ""}`}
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
            <span>PERSONALIZE SEU MÓVEL</span>
            <h3>{selectedFurniture.label}</h3>
          </div>
          <div className="furniture-dimensions">
            <DimensionControl
              label="Largura"
              value={width}
              min={selectedFurniture.width.min}
              max={selectedFurniture.width.max}
              onChange={setWidth}
            />
            <DimensionControl
              label="Altura"
              value={height}
              min={selectedFurniture.height.min}
              max={selectedFurniture.height.max}
              onChange={setHeight}
            />
            <DimensionControl
              label="Profundidade"
              value={depth}
              min={selectedFurniture.depth.min}
              max={selectedFurniture.depth.max}
              onChange={setDepth}
            />
          </div>

          <fieldset className="furniture-options">
            <legend>Acabamento</legend>
            <div className="furniture-choice-list furniture-choice-list--finishes">
              {FINISHES.map((option) => (
                <button
                  aria-pressed={finish.name === option.name}
                  className={`furniture-choice furniture-choice--finish${finish.name === option.name ? " furniture-choice--selected" : ""}`}
                  key={option.name}
                  onClick={() => setFinish(option)}
                  type="button"
                >
                  <span
                    className="furniture-finish__swatch"
                    style={{ backgroundColor: option.color }}
                  />
                  {option.name}
                  {finish.name === option.name && <Check size={13} />}
                </button>
              ))}
            </div>
          </fieldset>

          {supportsDoors && (
            <fieldset className="furniture-options">
              <legend>Modelo das portas</legend>
              <div className="furniture-choice-list">
                {(furnitureType === "wardrobe"
                  ? [
                      { value: "hinged" as const, label: "De abrir" },
                      { value: "sliding" as const, label: "De correr" },
                    ]
                  : [{ value: "hinged" as const, label: "De abrir" }]
                ).map((option) => (
                  <button
                    aria-pressed={doorStyle === option.value}
                    className={`furniture-choice${doorStyle === option.value ? " furniture-choice--selected" : ""}`}
                    key={option.value}
                    onClick={() => setDoorStyle(option.value)}
                    type="button"
                  >
                    {option.label}
                    {doorStyle === option.value && <Check size={13} />}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {supportsMirror && (
            <fieldset className="furniture-options">
              <legend>Espelho nas portas</legend>
              <div className="furniture-choice-list">
                {[
                  { value: "none" as const, label: "Sem espelho" },
                  { value: "one" as const, label: "Em uma porta" },
                  { value: "both" as const, label: "Nas duas" },
                ].map((option) => (
                  <button
                    aria-pressed={mirrorStyle === option.value}
                    className={`furniture-choice${mirrorStyle === option.value ? " furniture-choice--selected" : ""}`}
                    key={option.value}
                    onClick={() => setMirrorStyle(option.value)}
                    type="button"
                  >
                    {option.label}
                    {mirrorStyle === option.value && <Check size={13} />}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          <fieldset className="furniture-options">
            <legend>Quantidade de gavetas</legend>
            <div className="furniture-choice-list">
              {selectedFurniture.drawers.map((count) => (
                <button
                  aria-pressed={drawerCount === count}
                  className={`furniture-choice${drawerCount === count ? " furniture-choice--selected" : ""}`}
                  key={count}
                  onClick={() => setDrawerCount(count)}
                  type="button"
                >
                  {count === 0 ? "Nenhuma" : count}
                  {drawerCount === count && <Check size={13} />}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="furniture-options">
            <legend>Puxadores</legend>
            <div className="furniture-choice-list">
              {[
                { value: "metal" as const, label: "Metálicos" },
                { value: "cove" as const, label: "Cava discreta" },
              ].map((option) => (
                <button
                  aria-pressed={handleStyle === option.value}
                  className={`furniture-choice${handleStyle === option.value ? " furniture-choice--selected" : ""}`}
                  key={option.value}
                  onClick={() => setHandleStyle(option.value)}
                  type="button"
                >
                  {option.label}
                  {handleStyle === option.value && <Check size={13} />}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="furniture-measurement-summary">
            <span>Medidas selecionadas</span>
            <strong>
              {(width / 100).toFixed(2)} × {(height / 100).toFixed(2)} ×{" "}
              {(depth / 100).toFixed(2)} m
            </strong>
          </div>

          {arSupported === false && (
            <p className="furniture-ar-note">
              <Smartphone size={15} />
              A visualização pela câmera fica disponível em celulares compatíveis.
            </p>
          )}
          {arSupported && (
            <p className="furniture-ar-note">
              <Smartphone size={15} />
              Seu celular está pronto para visualizar em realidade aumentada.
            </p>
          )}
          <button
            className="button button--gold furniture-quote-button"
            onClick={useConfiguration}
            type="button"
          >
            Levar medidas para o orçamento <ArrowRight size={16} />
          </button>
          <p className="furniture-disclaimer">
            As medidas são ajustáveis em centímetros e a escala do modelo acompanha
            os valores escolhidos. Na câmera, as cotas aparecem no modo WebXR;
            alguns modos de AR nativos podem ocultar essas etiquetas. Projeto final
            e viabilidade devem ser confirmados com a equipe Leal.
          </p>
        </div>
      </div>
    </section>
  );
}
