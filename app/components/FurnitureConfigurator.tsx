"use client";

import type { ModelViewerElement } from "@google/model-viewer";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Smartphone } from "lucide-react";

const FINISHES = [
  { name: "Carvalho", color: "#b7895f" },
  { name: "Areia", color: "#d8cbb5" },
  { name: "Grafite", color: "#68645f" },
] as const;

type Finish = (typeof FINISHES)[number];

type FurnitureConfiguration = {
  width: number;
  height: number;
  depth: number;
  finish: Finish;
};

type FurnitureConfiguratorProps = {
  onUseConfiguration: (details: string) => void;
};

function createCabinetScene(
  THREE: typeof import("three"),
  { width, height, depth, finish }: FurnitureConfiguration,
) {
  const scene = new THREE.Scene();
  const widthMeters = width / 100;
  const heightMeters = height / 100;
  const depthMeters = depth / 100;
  const board = 0.018;
  const baseHeight = 0.09;
  const carcassDepth = depthMeters - board;
  const carcassCenterZ = -board / 2;
  const finishMaterial = new THREE.MeshStandardMaterial({
    color: finish.color,
    roughness: 0.74,
  });
  const interiorMaterial = new THREE.MeshStandardMaterial({
    color: finish.name === "Grafite" ? "#514d49" : "#c8baa7",
    roughness: 0.82,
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

  const doorHeight = heightMeters - baseHeight - board * 2;
  const doorWidth = (widthMeters - board * 3) / 2;
  const doorCenterY = baseHeight + doorHeight / 2 + board;
  const doorOffsetX = doorWidth / 2 + board / 2;
  const doorZ = depthMeters / 2 - board / 2;

  addPanel("Porta esquerda", finishMaterial, -doorOffsetX, doorCenterY, doorZ, doorWidth, doorHeight, board);
  addPanel("Porta direita", finishMaterial, doorOffsetX, doorCenterY, doorZ, doorWidth, doorHeight, board);

  const handleGeometry = new THREE.CylinderGeometry(0.0045, 0.0045, 0.16, 12);
  const handlePositions = [
    -board / 2 - 0.055,
    board / 2 + 0.055,
  ];
  handlePositions.forEach((x, index) => {
    const handle = new THREE.Mesh(handleGeometry, handleMaterial);
    handle.name = `Puxador ${index + 1}`;
    handle.position.set(x, doorCenterY, depthMeters / 2 - 0.0045);
    scene.add(handle);
  });

  return scene;
}

function createModelViewer(container: HTMLDivElement) {
  const viewer = document.createElement("model-viewer") as ModelViewerElement;
  viewer.setAttribute("camera-controls", "");
  viewer.setAttribute("touch-action", "pan-y");
  viewer.setAttribute("ar", "");
  viewer.setAttribute("ar-modes", "webxr scene-viewer quick-look");
  viewer.setAttribute("shadow-intensity", "1");
  viewer.setAttribute("environment-image", "neutral");
  viewer.setAttribute("interaction-prompt", "none");
  viewer.setAttribute("alt", "Visualização 3D do armário configurado");

  const arButton = document.createElement("button");
  arButton.slot = "ar-button";
  arButton.className = "furniture-ar-button";
  arButton.type = "button";
  arButton.innerHTML = '<span class="furniture-ar-button__icon"></span> Ver no meu espaço';
  viewer.append(arButton);
  container.replaceChildren(viewer);

  return viewer;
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
  return (
    <label className="furniture-dimension">
      <span className="furniture-dimension__top">
        <span>{label}</span>
        <strong>{value} cm</strong>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={5}
        value={value}
        onChange={(event) => onChange(Number(event.currentTarget.value))}
        aria-label={`${label} do armário`}
      />
      <span className="furniture-dimension__bounds" aria-hidden="true">
        <span>{min} cm</span>
        <span>{max} cm</span>
      </span>
    </label>
  );
}

export default function FurnitureConfigurator({
  onUseConfiguration,
}: FurnitureConfiguratorProps) {
  const [width, setWidth] = useState(160);
  const [height, setHeight] = useState(220);
  const [depth, setDepth] = useState(60);
  const [finish, setFinish] = useState<Finish>(FINISHES[0]);
  const [viewerReady, setViewerReady] = useState(false);
  const [modelLoading, setModelLoading] = useState(true);
  const [arSupported, setArSupported] = useState<boolean | null>(null);
  const [modelError, setModelError] = useState(false);
  const viewerContainerRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<ModelViewerElement | null>(null);
  const modelUrlsRef = useRef<string[]>([]);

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
        viewer = createModelViewer(viewerContainerRef.current);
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
        const scene = createCabinetScene(THREE, { width, height, depth, finish });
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
        viewer.setAttribute("camera-target", `0m ${(height / 200).toFixed(2)}m 0m`);
        viewer.setAttribute("camera-orbit", `35deg 72deg ${cameraDistance.toFixed(2)}m`);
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
  }, [depth, finish, height, viewerReady, width]);

  const useConfiguration = () => {
    const details =
      `Armário para closet: ${width} cm (largura) x ${height} cm (altura) x ` +
      `${depth} cm (profundidade), acabamento ${finish.name}. Visualização 3D ilustrativa.`;
    onUseConfiguration(details);
  };

  return (
    <section className="furniture-section" id="simulador">
      <div className="furniture-section__heading">
        <p className="eyebrow eyebrow--muted">Experimente antes de planejar</p>
        <h2>
          Seu armário,
          <br />
          <em>no seu espaço.</em>
        </h2>
        <p>
          Ajuste as medidas e o acabamento, explore o modelo em 3D e veja como
          ele fica no ambiente usando a câmera do celular.
        </p>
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
            Arraste para girar · Use dois dedos para aproximar
          </p>
        </div>

        <div className="furniture-controls">
          <div className="furniture-controls__intro">
            <span>01 / PERSONALIZE</span>
            <h3>Do tamanho ideal.</h3>
          </div>
          <div className="furniture-dimensions">
            <DimensionControl label="Largura" value={width} min={80} max={240} onChange={setWidth} />
            <DimensionControl label="Altura" value={height} min={180} max={260} onChange={setHeight} />
            <DimensionControl label="Profundidade" value={depth} min={35} max={80} onChange={setDepth} />
          </div>

          <fieldset className="furniture-finishes">
            <legend>Acabamento</legend>
            <div className="furniture-finishes__options">
              {FINISHES.map((option) => (
                <button
                  aria-label={option.name}
                  aria-pressed={finish.name === option.name}
                  className={`furniture-finish${finish.name === option.name ? " furniture-finish--selected" : ""}`}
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
            Modelo demonstrativo para referência visual. As medidas e o projeto
            final são confirmados com a equipe Leal.
          </p>
        </div>
      </div>
    </section>
  );
}
