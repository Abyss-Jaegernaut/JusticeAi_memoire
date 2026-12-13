"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { niveauVoix } from "@/lib/voix";

// Libra, l'assistant de Justice AI : un petit personnage 3D, dessiné ici même (aucun fichier de modèle).
// Son emblème est la balance de la justice (Thémis, Astrée, Libra) et sa plume dorée est celle de Maât.
// Quatre états : repos, écoute (il penche la tête, ses écouteurs grandissent et une main se met en coupe derrière l'oreille pour mieux entendre),
// réflexion (il regarde en l'air, se balance et pèse, le fléau oscille), parole (tout le corps suit la voix : buste, tête, plume et fléau ; seule la bouche en suit le volume).
// Dès qu'il travaille, un anneau doré tourne autour de lui.
// « compris » : un bref hochement de tête, les yeux plus ouverts, la balance se remet à l'équilibre.
export type EtatMascotte = "repos" | "ecoute" | "compris" | "reflexion" | "parole";

const PERLE = 0xfdfbf7;
const NUIT = 0x0e141f;
const OR = 0xf0b030;
const LUEUR = 0xffeaa6;
const JOUE = 0xe8845a;
const FEUILLE = 0xffcf4a;
const TIGE = 0x1a1f2b;

function approcher(valeur: number, cible: number, k: number) {
  return valeur + (cible - valeur) * Math.min(1, k);
}

// Point à la surface du corps (longitude et latitude en degrés).
function surface(lon: number, lat: number, r = 1.012) {
  const a = (lon * Math.PI) / 180;
  const b = (lat * Math.PI) / 180;
  return new THREE.Vector3(r * Math.cos(b) * Math.sin(a), r * 1.02 * Math.sin(b), r * Math.cos(b) * Math.cos(a));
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

// Étoile à quatre branches, pour les scintillements.
function formeEtoile() {
  const s = new THREE.Shape();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? 1 : 0.2;
    const a = (i * Math.PI) / 4 + Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  s.closePath();
  return s;
}

// Feuille pointue, un peu courbée : la plume de Maât.
function formeFeuille() {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(0.24, 0.08, 0.22, 0.42, 0.04, 0.66);
  s.bezierCurveTo(-0.15, 0.44, -0.2, 0.1, 0, 0);
  return s;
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
    camera.position.set(0, 0.3, 7.6);
    camera.lookAt(0, 0.22, 0);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x9aa1b2, 1.6));
    const clef = new THREE.DirectionalLight(0xffffff, 2.3);
    clef.position.set(2.5, 3.5, 4.5);
    scene.add(clef);
    const contre = new THREE.DirectionalLight(0xffc995, 1.5);
    contre.position.set(-3, 1.5, -2.5);
    scene.add(contre);

    const libres: { dispose: () => void }[] = [];
    const geo = <T extends THREE.BufferGeometry>(g: T) => { libres.push(g); return g; };
    const mat = <T extends THREE.Material>(m: T) => { libres.push(m); return m; };

    const perso = new THREE.Group();
    scene.add(perso);

    // Corps : une perle blanche et brillante.
    const peau = mat(new THREE.MeshPhysicalMaterial({ color: PERLE, roughness: 0.32, clearcoat: 0.9, clearcoatRoughness: 0.18 }));
    const corps = new THREE.Mesh(geo(new THREE.SphereGeometry(1, 64, 48)), peau);
    corps.scale.set(1, 1.02, 1);
    perso.add(corps);

    // Visage : une grande vitre sombre et brillante, légèrement bombée.
    const verre = mat(new THREE.MeshPhysicalMaterial({ color: NUIT, roughness: 0.1, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.04 }));
    const visage = new THREE.Mesh(geo(new THREE.SphereGeometry(1, 64, 48)), verre);
    visage.scale.set(0.86, 0.58, 0.5);
    visage.position.set(0, 0.34, 0.58);
    perso.add(visage);

    const lueur = mat(new THREE.MeshBasicMaterial({ color: LUEUR }));
    const yeux = new THREE.Group();
    const oeilG = new THREE.Mesh(geo(new THREE.CapsuleGeometry(0.075, 0.2, 8, 16)), lueur);
    const oeilD = new THREE.Mesh(oeilG.geometry, lueur);
    oeilG.position.set(-0.3, 0, 0);
    oeilD.position.set(0.3, 0, 0);
    oeilG.scale.z = oeilD.scale.z = 0.5;
    yeux.add(oeilG, oeilD);
    yeux.position.set(0, 0.45, 1.065);
    perso.add(yeux);

    const sourire = new THREE.Mesh(geo(new THREE.TorusGeometry(0.11, 0.02, 8, 32, Math.PI)), lueur);
    sourire.rotation.z = Math.PI;
    sourire.position.set(0, 0.27, 1.085);
    perso.add(sourire);
    const bouche = new THREE.Mesh(geo(new THREE.SphereGeometry(0.1, 24, 16)), lueur);
    bouche.position.set(0, 0.2, 1.08);
    bouche.visible = false;
    perso.add(bouche);

    const joue = mat(new THREE.MeshBasicMaterial({ color: JOUE, transparent: true, opacity: 0.9 }));
    for (const s of [-1, 1]) {
      const j = new THREE.Mesh(geo(new THREE.CircleGeometry(0.085, 24)), joue);
      j.position.set(0.56 * s, 0.25, 0.97);
      j.rotation.y = 0.6 * s;
      perso.add(j);
    }

    // Filets dorés sur le ventre, qui contournent la balance et se rejoignent en dessous.
    const or = mat(new THREE.MeshStandardMaterial({ color: OR, emissive: OR, emissiveIntensity: 0.3, roughness: 0.3, metalness: 0.4 }));
    const trace = [[-62, -14], [-55, -30], [-45, -46], [-30, -58], [-14, -65], [0, -68]];
    for (const s of [-1, 1]) {
      const courbe = new THREE.CatmullRomCurve3(trace.map(([lon, lat]) => surface(lon * s, lat)));
      perso.add(new THREE.Mesh(geo(new THREE.TubeGeometry(courbe, 48, 0.02, 8, false)), or));
    }
    const losange = new THREE.Mesh(geo(new THREE.SphereGeometry(0.07, 16, 12)), or);
    losange.position.copy(surface(0, -69, 1.0));
    losange.scale.set(1.6, 0.45, 0.5);
    losange.rotation.x = 0.7;
    perso.add(losange);

    // Emblème : la balance dorée, posée sur le ventre. Le fléau penche selon l'état,
    // les plateaux restent à l'horizontale.
    const balance = new THREE.Group();
    balance.position.set(0, -0.54, 0.87);
    balance.rotation.x = 0.38;
    balance.scale.setScalar(1.42);
    perso.add(balance);
    const pied = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.022, 0.028, 0.3, 12)), or);
    pied.position.y = -0.015;
    const socle = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.09, 0.11, 0.028, 24)), or);
    socle.position.y = -0.16;
    const axe = new THREE.Mesh(geo(new THREE.SphereGeometry(0.04, 16, 12)), or);
    axe.position.y = 0.14;
    balance.add(pied, socle, axe);
    const fleau = new THREE.Group();
    fleau.position.y = 0.14;
    fleau.add(new THREE.Mesh(geo(new THREE.BoxGeometry(0.62, 0.026, 0.03)), or));
    const cuvette = geo(new THREE.SphereGeometry(0.09, 24, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2));
    const fil = geo(new THREE.CylinderGeometry(0.004, 0.004, 0.15, 6));
    const plateaux = [-1, 1].map((s) => {
      const p = new THREE.Group();
      p.position.set(0.29 * s, 0, 0);
      const l = new THREE.Mesh(fil, or);
      l.position.y = -0.075;
      const c = new THREE.Mesh(cuvette, or);
      c.position.y = -0.15;
      p.add(l, c);
      fleau.add(p);
      return p;
    });
    balance.add(fleau);

    // Écouteurs : un disque sombre cerclé d'or de chaque côté.
    const anneau = geo(new THREE.TorusGeometry(0.2, 0.04, 12, 40));
    const disque = geo(new THREE.CylinderGeometry(0.175, 0.175, 0.08, 32));
    const ecouteurs = [-1, 1].map((s) => {
      const g = new THREE.Group();
      g.position.set(0.96 * s, 0.18, 0.22);
      g.rotation.y = -0.6 * s;
      const r = new THREE.Mesh(anneau, or);
      r.rotation.y = Math.PI / 2;
      const d = new THREE.Mesh(disque, verre);
      d.rotation.z = Math.PI / 2;
      g.add(r, d);
      perso.add(g);
      return g;
    });

    // Menton : la tête est une sphère de rayon 1. La main se pose sur sa surface (jamais dedans), tourne avec elle
    // et glisse le long de la courbe, avec un léger appui à chaque passage.
    const RAYON_TETE = 1.0;
    const DECALAGE_MAIN = 0.22; // distance entre le centre de la main et la peau : les bouts des doigts effleurent le menton
    const _n = new THREE.Vector3(), _u = new THREE.Vector3(), _x = new THREE.Vector3(), _z = new THREE.Vector3();
    const _p = new THREE.Vector3(), _base = new THREE.Matrix4(), _eu = new THREE.Euler();
    const poserSurLeMenton = (phi: number, theta: number, pression: number, recul: number) => {
      _n.set(Math.sin(phi) * Math.cos(theta), Math.sin(theta), Math.cos(phi) * Math.cos(theta));
      _u.set(0, 1, 0).addScaledVector(_n, -_n.y).normalize().applyAxisAngle(_n, 0.35); // doigts vers le haut, un peu penchés
      _z.copy(_n).negate(); // la paume regarde la peau, les doigts se referment vers elle
      _x.crossVectors(_u, _z);
      _base.makeBasis(_x, _u, _z);
      _eu.setFromRotationMatrix(_base, "XYZ");
      _p.copy(_n).multiplyScalar(RAYON_TETE + DECALAGE_MAIN - pression + recul);
    };
    // Main : une seule, en coupe derrière l'oreille (paume vers l'avant, doigts recourbés), comme pour mieux entendre.
    const doigt = geo(new THREE.CapsuleGeometry(0.046, 0.1, 6, 12));
    const mainEcoute = new THREE.Group();
    const paume = new THREE.Mesh(geo(new THREE.SphereGeometry(0.2, 28, 20)), peau);
    paume.scale.set(0.95, 1.1, 0.42);
    const poignet = new THREE.Mesh(geo(new THREE.CapsuleGeometry(0.075, 0.14, 6, 12)), peau);
    poignet.position.set(0.02, -0.36, -0.03);
    mainEcoute.add(paume, poignet);
    const doigts = [[-0.125, 0.9], [-0.042, 1.08], [0.042, 1], [0.125, 0.78]].map(([x, l]) => {
      const base = new THREE.Group();
      base.position.set(x, 0.17, 0.02);
      const p1 = new THREE.Mesh(doigt, peau);
      p1.position.y = 0.085 * l;
      p1.scale.y = l;
      const bout = new THREE.Group();
      bout.position.y = 0.16 * l;
      const p2 = new THREE.Mesh(doigt, peau);
      p2.position.y = 0.065 * l;
      p2.scale.set(0.9, 0.85 * l, 0.9);
      bout.add(p2);
      base.add(p1, bout);
      mainEcoute.add(base);
      return { base, bout };
    });
    const pouce = new THREE.Group();
    pouce.position.set(-0.17, -0.1, 0.05);
    pouce.rotation.set(0.35, 0, 0.95);
    const pc1 = new THREE.Mesh(doigt, peau);
    pc1.position.y = 0.07;
    const pc2 = new THREE.Mesh(doigt, peau);
    pc2.position.set(0, 0.17, 0.02);
    pc2.scale.set(0.9, 0.8, 0.9);
    pc2.rotation.x = 0.3;
    pouce.add(pc1, pc2);
    mainEcoute.add(pouce);
    mainEcoute.visible = false;
    mainEcoute.scale.setScalar(0.001);
    perso.add(mainEcoute);

    // Antenne : un fil sombre et la plume de Maât, dorée. Sa lueur dit ce qu'il fait.
    const sombre = mat(new THREE.MeshStandardMaterial({ color: TIGE, roughness: 0.4, metalness: 0.2 }));
    const base = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.075, 0.095, 0.06, 20)), sombre);
    base.position.set(0, 1.0, 0);
    const tige = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.015, 0.015, 0.26, 8)), sombre);
    tige.position.set(0, 1.13, 0);
    perso.add(base, tige);
    const matBoule = mat(new THREE.MeshStandardMaterial({ color: FEUILLE, emissive: FEUILLE, emissiveIntensity: 0.6, roughness: 0.4 }));
    const boule = new THREE.Group();
    boule.position.set(0, 1.25, 0);
    const feuille = new THREE.Mesh(
      geo(new THREE.ExtrudeGeometry(formeFeuille(), { depth: 0.03, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 3, curveSegments: 24 })),
      matBoule,
    );
    feuille.position.z = -0.015;
    boule.add(feuille);
    boule.rotation.z = -0.32;
    perso.add(boule);

    // Anneau doré et étoiles : ils apparaissent quand il écoute, réfléchit ou parle.
    const dore = mat(new THREE.MeshBasicMaterial({ color: 0xffc94d, transparent: true, opacity: 0 }));
    const orbite = new THREE.Group();
    orbite.rotation.x = 1.2;
    orbite.rotation.z = -0.3;
    orbite.add(new THREE.Mesh(geo(new THREE.TorusGeometry(1.6, 0.03, 8, 96)), dore));
    perso.add(orbite);
    const matEtoile = mat(new THREE.MeshBasicMaterial({ color: 0xffc94d, transparent: true, opacity: 0, side: THREE.DoubleSide }));
    const formeEtoileGeo = geo(new THREE.ShapeGeometry(formeEtoile()));
    const etoiles = ([[-1.35, 0.95, 0.5, 0.2], [1.3, -0.15, 0.6, 0.17], [-1.0, -0.7, 0.7, 0.11], [1.0, 1.15, 0.4, 0.1]] as const).map(([x, y, z, r]) => {
      const m = new THREE.Mesh(formeEtoileGeo, matEtoile);
      m.position.set(x, y, z);
      m.userData.r = r;
      perso.add(m);
      return m;
    });

    const ombre = new THREE.Mesh(geo(new THREE.PlaneGeometry(2.4, 2.4)), mat(new THREE.MeshBasicMaterial({ map: textureOmbre(), transparent: true, depthWrite: false })));
    ombre.rotation.x = -Math.PI / 2;
    ombre.position.set(0, -1.45, 0);
    scene.add(ombre);
    const matSol = mat(new THREE.MeshBasicMaterial({ color: 0xffc94d, transparent: true, opacity: 0 }));
    const sol = new THREE.Mesh(geo(new THREE.TorusGeometry(0.88, 0.014, 6, 80)), matSol);
    sol.rotation.x = Math.PI / 2;
    sol.position.set(0, -1.36, 0);
    scene.add(sol);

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
    const s = { tilt: 0, lx: 0, ly: 0, yeux: 1, lueur: 0.6, penche: 0, niveau: 0, fleau: 0, orbite: 0, oreille: 0, mains: 0, niv: 0, parle: 0, refl: 0, menton: 0 };
    let angleOrbite = 0;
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
      else if (e === "compris") { yeuxC = 1.2; lueurC = 1.8; lx *= 0.2; ly *= 0.2; }
      s.tilt = approcher(s.tilt, tilt, k);
      s.lx = approcher(s.lx, lx, k);
      s.ly = approcher(s.ly, ly, k);
      s.yeux = approcher(s.yeux, yeuxC, k);
      s.lueur = approcher(s.lueur, lueurC, k * 1.5);
      s.penche = approcher(s.penche, penche, k);
      // Le volume est lissé : il suit la voix sans trembler.
      s.niveau = approcher(s.niveau, e === "parole" ? niveauVoix.valeur : 0, dt * (niveauVoix.valeur > s.niveau ? 9 : 4));
      s.niv = approcher(s.niv, e === "ecoute" ? niveauVoix.valeur : 0, dt * (niveauVoix.valeur > s.niv ? 9 : 4));
      s.oreille = approcher(s.oreille, e === "ecoute" ? 1 : 0, dt * 4);
      s.mains = approcher(s.mains, e === "ecoute" ? 1 : 0, dt * 3.5);
      s.parle = approcher(s.parle, e === "parole" ? 1 : 0, dt * 3.5);
      s.refl = approcher(s.refl, e === "reflexion" ? 1 : 0, dt * 3);
      s.menton = approcher(s.menton, e === "reflexion" ? 1 : 0, dt * 3);
      s.orbite = approcher(s.orbite, e === "repos" ? 0 : 1, dt * 3);

      let fleauC = Math.sin(t * 0.9) * 0.05 * amp;
      if (e === "ecoute") fleauC = 0.12 + niveauVoix.valeur * 0.3;
      else if (e === "reflexion") fleauC = Math.sin(t * 2.4) * 0.3 * amp;
      else if (e === "parole") fleauC = Math.sin(t * 3.2) * (0.05 + niveauVoix.valeur * 0.18) * amp;
      else if (e === "compris") fleauC = 0;
      s.fleau = approcher(s.fleau, fleauC, dt * 10);
      fleau.rotation.z = s.fleau;
      for (const p of plateaux) p.rotation.z = -s.fleau;

      // Parole : tout le corps vit (rebond, balancement, hochements). Réflexion : il se balance lentement. Écoute : il se penche vers le son.
      perso.position.y = Math.sin(t * 1.7) * 0.06 * amp
        + s.parle * (Math.abs(Math.sin(t * 3.3)) * 0.05 + s.niveau * 0.07) * amp
        + s.refl * Math.sin(t * 2.1) * 0.03 * amp
        + s.oreille * s.niv * 0.04 * amp;
      perso.rotation.z = s.tilt + Math.sin(t * 0.8) * 0.02 * amp
        + s.parle * Math.sin(t * 2.2) * 0.06 * amp
        + s.refl * Math.sin(t * 1.15) * 0.07 * amp;
      perso.rotation.y = s.lx * 0.35 + Math.sin(t * 0.5) * 0.08 * amp
        + s.parle * Math.sin(t * 1.45) * 0.2 * amp
        + s.refl * Math.sin(t * 0.85) * 0.22 * amp
        + s.oreille * Math.sin(t * 1.3) * 0.05 * amp;
      perso.rotation.x = -s.penche + s.ly * -0.12 + (e === "compris" ? Math.sin(t * 9) * 0.1 * amp : 0)
        + s.parle * (-s.niveau * 0.12 + Math.sin(t * 2.9) * 0.04) * amp;
      corps.scale.set(1 + s.niveau * 0.025, 1.02 - s.niveau * 0.02 + s.niv * 0.015, 1 + s.niveau * 0.025);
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
      yeux.position.y = 0.45 + s.ly * 0.04;

      const ouvert = s.niveau > (bouche.visible ? 0.03 : 0.08);
      sourire.visible = !ouvert;
      bouche.visible = ouvert;
      bouche.scale.set(1 + s.niveau * 0.5, 0.12 + s.niveau * 1.4, 0.35);

      matBoule.emissiveIntensity = s.lueur;
      boule.scale.setScalar(1 + (e === "reflexion" ? 0.1 * Math.sin(t * 8) : 0) + s.niveau * 0.2);
      boule.rotation.z = -0.32 + Math.sin(t * 1.5) * 0.05 * amp + s.niv * 0.2 + s.parle * Math.sin(t * 5.5) * (0.05 + s.niveau * 0.12) * amp;
      // Écoute : les écouteurs grandissent et s'écartent un peu, puis battent doucement avec le son. En parole ils restent calmes.
      const pouls = 1 + s.oreille * (0.5 + s.niv * 0.14);
      ecouteurs.forEach((g, i) => { g.scale.setScalar(pouls); g.position.x = (i === 0 ? -1 : 1) * 0.96 * (1 + s.oreille * 0.07); });
      // La même main sert à deux gestes : en coupe derrière l'oreille (écoute), ou qui caresse le menton (réflexion).
      const presence = Math.min(1, s.mains + s.menton);
      const pop = presence < 1 ? presence + Math.sin(Math.PI * presence) * 0.18 : 1;
      const leve = 1 - presence;
      const m = s.mains + s.menton > 0.001 ? s.menton / (s.mains + s.menton) : 0;
      const mix = (a: number, b: number) => a + (b - a) * m;
      const caresse = Math.sin(t * 2.4) * amp;
      // Le menton : la main va et vient sur la courbe, monte un peu à l'aller, appuie légèrement à chaque passage.
      poserSurLeMenton(0.04 + caresse * 0.3, -0.12 + Math.sin(t * 2.4 + 1.1) * 0.035 * amp, 0.012 + Math.sin(t * 4.8) * 0.012 * amp, leve * 0.45);
      mainEcoute.visible = presence > 0.02;
      mainEcoute.scale.setScalar(Math.max(0.001, pop * mix(1.25, 1.0)));
      mainEcoute.position.set(
        mix(1.3 + leve * 0.5 + s.oreille * 0.05, _p.x),
        mix(0.24 - leve * 0.5 + Math.sin(t * 2) * 0.012 * amp, _p.y - leve * 0.4),
        mix(0.3, _p.z));
      mainEcoute.rotation.set(
        mix(0.05 + leve * 0.5, _eu.x),
        mix(-0.75 - s.niv * 0.1 + Math.sin(t * 2.2) * 0.04 * amp, _eu.y),
        mix(-0.1 - leve * 0.3, _eu.z));
      // Les doigts se referment un peu avec le son (écoute) ; au menton ils forment un poing lâche.
      const serre = 1 + s.niv * 0.3 + Math.sin(t * 3) * 0.05 * amp;
      doigts.forEach((f, i) => {
        f.base.rotation.x = mix((0.5 + i * 0.03) * serre, 1.25 + i * 0.04);
        f.bout.rotation.x = mix(0.95 * serre, 1.3);
      });
      dore.opacity = s.orbite * 0.85;
      matSol.opacity = s.orbite * 0.5;
      matEtoile.opacity = 0.35 + s.orbite * 0.65;
      angleOrbite += dt * (0.6 + s.refl * 2 + s.parle * 0.5) * amp;
      orbite.rotation.y = angleOrbite;
      sol.scale.setScalar(1 + 0.06 * Math.sin(t * 2.2) * amp);
      etoiles.forEach((m, i) => m.scale.setScalar(m.userData.r * (0.7 + 0.3 * Math.sin(t * 2.4 + i * 1.7) * amp)));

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
