"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { niveauVoix } from "@/lib/voix";

// Libra, l'assistant de Justice AI : un petit personnage 3D, dessiné ici même (aucun fichier de modèle).
// Son emblème est la balance de la justice (Thémis, Astrée, Libra) et son antenne est la plume de Maât.
// Quatre états : repos, écoute (il penche la tête, le niveau du micro fait vibrer sa plume),
// réflexion (il regarde en l'air et pèse, le fléau oscille), parole (sa bouche suit le volume de la voix).
export type EtatMascotte = "repos" | "ecoute" | "reflexion" | "parole";

const CREME = 0xf6f1e8;
const NUIT = 0x101826;
const ORANGE = 0xf08a5d;
const OR = 0xe2b04a;
const PLUME = 0xfff1dc;
const LUEUR = 0xffe3bf;

function approcher(valeur: number, cible: number, k: number) {
  return valeur + (cible - valeur) * Math.min(1, k);
}

function textureOmbre() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const d = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  d.addColorStop(0, "rgba(0,0,0,.34)");
  d.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = d;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

export default function Mascotte({ etat, className = "" }: { etat: EtatMascotte; className?: string }) {
  const boite = useRef<HTMLDivElement>(null);
  const etatRef = useRef(etat);
  const [sansWebgl, setSansWebgl] = useState(false);
  useEffect(() => { etatRef.current = etat; }, [etat]);

  useEffect(() => {
    const el = boite.current;
    if (!el) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setSansWebgl(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
    camera.position.set(0, 0.2, 7.4);
    camera.lookAt(0, 0.1, 0);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x8a93a6, 1.5));
    const clef = new THREE.DirectionalLight(0xffffff, 2.4);
    clef.position.set(2.5, 3.5, 4.5);
    scene.add(clef);
    const contre = new THREE.DirectionalLight(0xffb98f, 1.6);
    contre.position.set(-3, 1.5, -2.5);
    scene.add(contre);

    const libres: { dispose: () => void }[] = [];
    const geo = <T extends THREE.BufferGeometry>(g: T) => { libres.push(g); return g; };
    const mat = <T extends THREE.Material>(m: T) => { libres.push(m); return m; };

    const perso = new THREE.Group();
    scene.add(perso);

    const peau = mat(new THREE.MeshPhysicalMaterial({ color: CREME, roughness: 0.4, clearcoat: 0.7, clearcoatRoughness: 0.25 }));
    const corps = new THREE.Mesh(geo(new THREE.SphereGeometry(1, 64, 48)), peau);
    corps.scale.set(1, 1.1, 0.96);
    perso.add(corps);

    // Visage : une vitre sombre et brillante, légèrement bombée.
    const verre = mat(new THREE.MeshPhysicalMaterial({ color: NUIT, roughness: 0.12, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05 }));
    const visage = new THREE.Mesh(geo(new THREE.SphereGeometry(1, 64, 48)), verre);
    visage.scale.set(0.8, 0.58, 0.46);
    visage.position.set(0, 0.2, 0.62);
    perso.add(visage);

    const lueur = mat(new THREE.MeshBasicMaterial({ color: LUEUR }));
    const yeux = new THREE.Group();
    const oeilG = new THREE.Mesh(geo(new THREE.CapsuleGeometry(0.07, 0.15, 8, 16)), lueur);
    const oeilD = new THREE.Mesh(oeilG.geometry, lueur);
    oeilG.position.set(-0.26, 0, 0);
    oeilD.position.set(0.26, 0, 0);
    oeilG.scale.z = oeilD.scale.z = 0.5;
    yeux.add(oeilG, oeilD);
    yeux.position.set(0, 0.28, 1.045);
    perso.add(yeux);

    const sourire = new THREE.Mesh(geo(new THREE.TorusGeometry(0.1, 0.018, 8, 32, Math.PI)), lueur);
    sourire.rotation.z = Math.PI;
    sourire.position.set(0, 0.1, 1.06);
    perso.add(sourire);
    const bouche = new THREE.Mesh(geo(new THREE.SphereGeometry(0.1, 24, 16)), lueur);
    bouche.position.set(0, 0.06, 1.05);
    bouche.visible = false;
    perso.add(bouche);

    const joue = mat(new THREE.MeshBasicMaterial({ color: ORANGE, transparent: true, opacity: 0.5 }));
    for (const s of [-1, 1]) {
      const j = new THREE.Mesh(geo(new THREE.CircleGeometry(0.075, 24)), joue);
      j.position.set(0.45 * s, 0.09, 1.0);
      j.rotation.y = 0.5 * s;
      perso.add(j);
    }

    // Emblème : une petite balance dorée sur la poitrine. Le fléau penche selon l'état,
    // les plateaux restent à l'horizontale.
    const or = mat(new THREE.MeshStandardMaterial({ color: OR, emissive: OR, emissiveIntensity: 0.22, roughness: 0.35, metalness: 0.35 }));
    const balance = new THREE.Group();
    balance.position.set(0, -0.6, 0.86);
    balance.rotation.x = 0.38;
    balance.scale.setScalar(1.3);
    perso.add(balance);
    const pied = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.024, 0.03, 0.4, 12)), or);
    pied.position.y = -0.04;
    const socle = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.1, 0.12, 0.03, 24)), or);
    socle.position.y = -0.25;
    const axe = new THREE.Mesh(geo(new THREE.SphereGeometry(0.045, 16, 12)), or);
    axe.position.y = 0.17;
    balance.add(pied, socle, axe);
    const fleau = new THREE.Group();
    fleau.position.y = 0.17;
    const barre = new THREE.Mesh(geo(new THREE.BoxGeometry(0.62, 0.028, 0.03)), or);
    fleau.add(barre);
    const cuvette = geo(new THREE.SphereGeometry(0.1, 24, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2));
    const fil = geo(new THREE.CylinderGeometry(0.004, 0.004, 0.2, 6));
    const plateaux = [-1, 1].map((s) => {
      const p = new THREE.Group();
      p.position.set(0.3 * s, 0, 0);
      const l = new THREE.Mesh(fil, or);
      l.position.y = -0.1;
      const c = new THREE.Mesh(cuvette, or);
      c.position.y = -0.2;
      p.add(l, c);
      fleau.add(p);
      return p;
    });
    balance.add(fleau);

    // Antenne : la plume de Maât, sa lueur dit ce qu'il fait.
    const tige = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.026, 0.03, 0.26, 16)), peau);
    tige.position.set(0, 1.18, 0);
    perso.add(tige);
    const matBoule = mat(new THREE.MeshStandardMaterial({ color: PLUME, emissive: ORANGE, emissiveIntensity: 0.6, roughness: 0.5 }));
    const boule = new THREE.Group();
    boule.position.set(0, 1.34, 0);
    boule.rotation.z = -0.28;
    const barbes = new THREE.Mesh(geo(new THREE.SphereGeometry(1, 24, 16)), matBoule);
    barbes.scale.set(0.14, 0.3, 0.035);
    barbes.position.y = 0.2;
    const rachis = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.01, 0.01, 0.6, 6)), matBoule);
    rachis.position.y = 0.2;
    boule.add(barbes, rachis);
    perso.add(boule);

    // Bras : pivot à l'épaule.
    const bras = [-1, 1].map((s) => {
      const pivot = new THREE.Group();
      pivot.position.set(0.97 * s, 0.1, 0.1);
      const b = new THREE.Mesh(geo(new THREE.CapsuleGeometry(0.075, 0.3, 8, 16)), peau);
      b.position.y = -0.22;
      pivot.add(b);
      perso.add(pivot);
      return pivot;
    });

    const ombre = new THREE.Mesh(geo(new THREE.PlaneGeometry(2.4, 2.4)), mat(new THREE.MeshBasicMaterial({ map: textureOmbre(), transparent: true, depthWrite: false })));
    ombre.rotation.x = -Math.PI / 2;
    ombre.position.set(0, -1.4, 0);
    scene.add(ombre);

    const taille = () => {
      const w = Math.max(1, el.clientWidth);
      const h = Math.max(1, el.clientHeight);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    taille();
    const obs = new ResizeObserver(taille);
    obs.observe(el);

    const pointeur = { x: 0, y: 0 };
    const bouge = (e: PointerEvent) => {
      pointeur.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointeur.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", bouge, { passive: true });

    const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const amp = calme ? 0.25 : 1;
    const debut = performance.now();
    let dernier = debut;
    const s = { tilt: 0, lx: 0, ly: 0, yeux: 1, lueur: 0.6, penche: 0, niveau: 0, fleau: 0 };
    let prochainClin = 2.5;
    let debutClin = -1;

    renderer.setAnimationLoop(() => {
      const maintenant = performance.now();
      const dt = Math.min((maintenant - dernier) / 1000, 0.05);
      dernier = maintenant;
      const t = (maintenant - debut) / 1000;
      const e = etatRef.current;
      const k = dt * 6;

      let tilt = 0, lx = pointeur.x * 0.5, ly = pointeur.y * 0.3, yeuxC = 1, lueurC = 0.6, penche = 0;
      if (e === "ecoute") { tilt = 0.14; yeuxC = 1.15; lueurC = 0.8 + niveauVoix.valeur * 1.8; penche = 0.05; lx *= 0.3; ly *= 0.3; }
      else if (e === "reflexion") { tilt = -0.08; lx = 0.6 * Math.sin(t * 1.3); ly = 0.45; lueurC = 0.9 + 0.7 * Math.sin(t * 7); }
      else if (e === "parole") { lueurC = 0.7 + niveauVoix.valeur * 1.2; penche = 0.02; lx *= 0.4; ly *= 0.4; }
      s.tilt = approcher(s.tilt, tilt, k);
      s.lx = approcher(s.lx, lx, k);
      s.ly = approcher(s.ly, ly, k);
      s.yeux = approcher(s.yeux, yeuxC, k);
      s.lueur = approcher(s.lueur, lueurC, k * 1.5);
      s.penche = approcher(s.penche, penche, k);
      s.niveau = approcher(s.niveau, e === "parole" ? niveauVoix.valeur : 0, dt * 18);
      let fleauC = Math.sin(t * 0.9) * 0.05 * amp;
      if (e === "ecoute") fleauC = 0.12 + niveauVoix.valeur * 0.3;
      else if (e === "reflexion") fleauC = Math.sin(t * 2.4) * 0.3 * amp;
      else if (e === "parole") fleauC = Math.sin(t * 3.2) * (0.05 + niveauVoix.valeur * 0.18) * amp;
      s.fleau = approcher(s.fleau, fleauC, dt * 10);
      fleau.rotation.z = s.fleau;
      for (const p of plateaux) p.rotation.z = -s.fleau;

      perso.position.y = Math.sin(t * 1.7) * 0.06 * amp;
      perso.rotation.z = s.tilt + Math.sin(t * 0.8) * 0.02 * amp;
      perso.rotation.y = s.lx * 0.35 + Math.sin(t * 0.5) * 0.08 * amp;
      perso.rotation.x = -s.penche + s.ly * -0.12;
      ombre.scale.setScalar(1.1 - perso.position.y * 1.2);

      if (t > prochainClin && debutClin < 0) { debutClin = t; prochainClin = t + 2.5 + Math.random() * 3; }
      let clin = 1;
      if (debutClin >= 0) {
        const p = (t - debutClin) / 0.14;
        if (p >= 1) debutClin = -1;
        else clin = 1 - Math.sin(Math.PI * p) * 0.92;
      }
      yeux.scale.set(s.yeux, s.yeux * clin, 1);
      yeux.position.x = s.lx * 0.05;
      yeux.position.y = 0.28 + s.ly * 0.04;

      const ouvert = s.niveau > 0.05;
      sourire.visible = !ouvert;
      bouche.visible = ouvert;
      bouche.scale.set(1 + s.niveau * 0.5, 0.12 + s.niveau * 1.4, 0.35);

      matBoule.emissiveIntensity = s.lueur;
      boule.scale.setScalar(1 + (e === "reflexion" ? 0.18 * Math.sin(t * 8) : 0) + s.niveau * 0.25);
      const geste = e === "parole" ? s.niveau : 0;
      bras[0].rotation.z = 0.35 + Math.sin(t * 1.7 + 1) * 0.04 * amp + geste * 0.5 * Math.sin(t * 5) * amp;
      bras[1].rotation.z = -0.35 - Math.sin(t * 1.7) * 0.04 * amp - geste * 0.5 * Math.sin(t * 5 + 1.5) * amp;

      renderer.render(scene, camera);
    });

    return () => {
      renderer.setAnimationLoop(null);
      obs.disconnect();
      window.removeEventListener("pointermove", bouge);
      libres.forEach((x) => x.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div ref={boite} className={`mascotte ${className}`} role="img" aria-label="Libra, assistant Justice AI" data-etat={etat}>
      {sansWebgl && <div className="orbe" aria-hidden="true" />}
    </div>
  );
}
