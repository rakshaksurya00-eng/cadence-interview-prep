"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export type AvatarState =
  | "idle"
  | "speaking"
  | "listening"
  | "evaluating"
  | "failed";

export interface FaceTargetPoint {
  x: number; // -1 (left) to +1 (right)
  y: number; // -1 (down) to +1 (up)
}

interface InterviewStage3DProps {
  avatarState: AvatarState;
  interviewerLabel: string;
  interviewerSubtitle?: string;
  faceTarget?: FaceTargetPoint | null;
  eyeWarningCount?: number;
}

function detectWebglSupport(): boolean {
  if (typeof document === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      canvas.getContext("webgl2") || canvas.getContext("webgl")
    );
  } catch {
    return false;
  }
}

export default function InterviewStage3D({
  avatarState,
  interviewerLabel,
  interviewerSubtitle,
  faceTarget = null,
  eyeWarningCount = 0,
}: InterviewStage3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef<AvatarState>(avatarState);
  const faceTargetRef = useRef<FaceTargetPoint | null>(faceTarget);
  const [webglError, setWebglError] = useState(() => !detectWebglSupport());

  useEffect(() => {
    stateRef.current = avatarState;
  }, [avatarState]);

  useEffect(() => {
    faceTargetRef.current = faceTarget;
  }, [faceTarget]);

  useEffect(() => {
    if (webglError) return;
    const container = containerRef.current;
    if (!container) return;

    const reduceMotion =
      typeof window !== "undefined" &&
      (window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        document.documentElement.dataset.reduceMotion === "true");

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      queueMicrotask(() => setWebglError(true));
      return;
    }

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 340;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b121b);
    scene.fog = new THREE.FogExp2(0x0b121b, 0.068);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 1.35, 4.9);
    camera.lookAt(0, 0.92, 0);

    // Warm, flattering cartoon studio lighting
    const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x1e293b, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.45);
    keyLight.position.set(2.8, 4.4, 4.2);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xbae6fd, 0.65);
    fillLight.position.set(-3.0, 2.2, 3.0);
    scene.add(fillLight);

    const rimLight = new THREE.PointLight(0x14b8a6, 2.8, 12);
    rimLight.position.set(0, 2.5, -2.2);
    scene.add(rimLight);

    // Studio floor & desk
    const gridHelper = new THREE.GridHelper(18, 24, 0x134e4a, 0x16222f);
    gridHelper.position.y = -0.6;
    scene.add(gridHelper);

    const deskGeo = new THREE.CylinderGeometry(1.9, 2.1, 0.12, 48);
    const deskMat = new THREE.MeshStandardMaterial({
      color: 0x13202e,
      metalness: 0.45,
      roughness: 0.45,
    });
    const desk = new THREE.Mesh(deskGeo, deskMat);
    desk.position.y = -0.52;
    scene.add(desk);

    // Background Status Halo Ring
    const haloGeo = new THREE.TorusGeometry(1.58, 0.028, 16, 96);
    const haloMat = new THREE.MeshStandardMaterial({
      color: 0x14b8a6,
      emissive: 0x0f766e,
      emissiveIntensity: 0.85,
    });
    const halo = new THREE.Mesh(haloGeo, haloMat);
    halo.position.set(0, 0.98, -0.85);
    scene.add(halo);

    // =========================================================
    // 3D STYLIZED CARTOON INTERVIEWER CHARACTER
    // =========================================================
    const characterGroup = new THREE.Group();
    scene.add(characterGroup);

    const skinMat = new THREE.MeshStandardMaterial({
      color: 0xf4c7a1,
      roughness: 0.55,
      metalness: 0.05,
    });
    const hairMat = new THREE.MeshStandardMaterial({
      color: 0x1f2937,
      roughness: 0.65,
      metalness: 0.08,
    });
    const blazerMat = new THREE.MeshStandardMaterial({
      color: 0x1e3a5f,
      roughness: 0.5,
      metalness: 0.12,
    });
    const shirtMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.45,
    });
    const tieMat = new THREE.MeshStandardMaterial({
      color: 0x0f766e,
      roughness: 0.35,
    });
    const scleraMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.18,
    });
    const irisMat = new THREE.MeshStandardMaterial({
      color: 0x0f766e,
      roughness: 0.25,
    });
    const pupilMat = new THREE.MeshStandardMaterial({
      color: 0x090d16,
      roughness: 0.15,
    });
    const mouthMat = new THREE.MeshStandardMaterial({
      color: 0x7c2d36,
      roughness: 0.4,
    });
    const cheekMat = new THREE.MeshStandardMaterial({
      color: 0xf29f8d,
      roughness: 0.7,
      transparent: true,
      opacity: 0.55,
    });

    // Torso / Blazer Shoulders
    const torsoGeo = new THREE.CapsuleGeometry(0.46, 0.48, 12, 28);
    torsoGeo.scale(1.15, 1, 0.72);
    const torso = new THREE.Mesh(torsoGeo, blazerMat);
    torso.position.set(0, -0.08, 0);
    characterGroup.add(torso);

    // Shirt V-front
    const shirtGeo = new THREE.ConeGeometry(0.24, 0.55, 24);
    shirtGeo.rotateX(Math.PI);
    const shirt = new THREE.Mesh(shirtGeo, shirtMat);
    shirt.position.set(0, 0.14, 0.23);
    characterGroup.add(shirt);

    // Tie
    const tieGeo = new THREE.ConeGeometry(0.065, 0.42, 12);
    tieGeo.rotateX(Math.PI);
    const tie = new THREE.Mesh(tieGeo, tieMat);
    tie.position.set(0, 0.04, 0.31);
    characterGroup.add(tie);

    // Neck
    const neckGeo = new THREE.CylinderGeometry(0.14, 0.16, 0.28, 24);
    const neck = new THREE.Mesh(neckGeo, skinMat);
    neck.position.set(0, 0.44, 0);
    characterGroup.add(neck);

    // Articulated Cartoon Head Rig (turns continuously to track user's face!)
    const headRig = new THREE.Group();
    headRig.position.set(0, 1.02, 0.03);
    characterGroup.add(headRig);

    // Rounded Cartoon Head
    const headGeo = new THREE.SphereGeometry(0.54, 36, 32);
    headGeo.scale(0.96, 1.06, 0.94);
    const headMesh = new THREE.Mesh(headGeo, skinMat);
    headRig.add(headMesh);

    // Hair Cap + Top Swoop
    const hairCapGeo = new THREE.SphereGeometry(
      0.565,
      32,
      24,
      0,
      Math.PI * 2,
      0,
      Math.PI * 0.56
    );
    hairCapGeo.scale(0.98, 1.07, 0.97);
    const hairCap = new THREE.Mesh(hairCapGeo, hairMat);
    hairCap.rotation.x = -0.22;
    hairCap.position.set(0, 0.04, -0.02);
    headRig.add(hairCap);

    const hairSwoopGeo = new THREE.CapsuleGeometry(0.16, 0.38, 8, 16);
    hairSwoopGeo.rotateZ(Math.PI / 2.25);
    const hairSwoop = new THREE.Mesh(hairSwoopGeo, hairMat);
    hairSwoop.position.set(0.08, 0.44, 0.22);
    headRig.add(hairSwoop);

    // Ears
    const earGeo = new THREE.SphereGeometry(0.11, 16, 16);
    earGeo.scale(0.6, 1.0, 0.7);
    const leftEar = new THREE.Mesh(earGeo, skinMat);
    leftEar.position.set(-0.52, -0.02, -0.02);
    const rightEar = new THREE.Mesh(earGeo, skinMat);
    rightEar.position.set(0.52, -0.02, -0.02);
    headRig.add(leftEar, rightEar);

    // Soft Cartoon Nose
    const noseGeo = new THREE.SphereGeometry(0.068, 16, 16);
    noseGeo.scale(0.95, 0.85, 1.15);
    const nose = new THREE.Mesh(noseGeo, skinMat);
    nose.position.set(0, -0.03, 0.52);
    headRig.add(nose);

    // Subtle Rosy Cheeks
    const cheekGeo = new THREE.SphereGeometry(0.085, 16, 12);
    cheekGeo.scale(1.15, 0.75, 0.4);
    const leftCheek = new THREE.Mesh(cheekGeo, cheekMat);
    leftCheek.position.set(-0.26, -0.1, 0.42);
    const rightCheek = new THREE.Mesh(cheekGeo, cheekMat);
    rightCheek.position.set(0.26, -0.1, 0.42);
    headRig.add(leftCheek, rightCheek);

    // Eyes Group (Left & Right sockets + independently tracking eye balls!)
    const makeEye = (xPos: number) => {
      const socket = new THREE.Group();
      socket.position.set(xPos, 0.1, 0.43);

      const eyeballGeo = new THREE.SphereGeometry(0.105, 24, 24);
      const eyeball = new THREE.Mesh(eyeballGeo, scleraMat);
      socket.add(eyeball);

      const eyeLookGroup = new THREE.Group();
      socket.add(eyeLookGroup);

      const irisGeo = new THREE.SphereGeometry(0.056, 20, 20);
      irisGeo.scale(1, 1, 0.45);
      const iris = new THREE.Mesh(irisGeo, irisMat);
      iris.position.set(0, 0, 0.084);
      eyeLookGroup.add(iris);

      const pupilGeo = new THREE.SphereGeometry(0.031, 16, 16);
      pupilGeo.scale(1, 1, 0.45);
      const pupil = new THREE.Mesh(pupilGeo, pupilMat);
      pupil.position.set(0, 0, 0.098);
      eyeLookGroup.add(pupil);

      // Catchlight dot for lively cartoon gaze
      const glintGeo = new THREE.SphereGeometry(0.012, 8, 8);
      const glint = new THREE.Mesh(glintGeo, scleraMat);
      glint.position.set(0.018, 0.02, 0.105);
      eyeLookGroup.add(glint);

      // Eyelid for natural blinking
      const lidGeo = new THREE.SphereGeometry(
        0.114,
        20,
        16,
        0,
        Math.PI * 2,
        0,
        Math.PI * 0.52
      );
      const lid = new THREE.Mesh(lidGeo, skinMat);
      lid.rotation.x = -Math.PI * 0.42;
      socket.add(lid);

      return { socket, eyeLookGroup, lid, eyeballGeo, irisGeo, pupilGeo, glintGeo, lidGeo };
    };

    const leftEye = makeEye(-0.18);
    const rightEye = makeEye(0.18);
    headRig.add(leftEye.socket, rightEye.socket);

    // Expressive Eyebrows
    const browGeo = new THREE.CapsuleGeometry(0.026, 0.14, 6, 12);
    browGeo.rotateZ(Math.PI / 2);
    const leftBrow = new THREE.Mesh(browGeo, hairMat);
    leftBrow.position.set(-0.18, 0.25, 0.47);
    const rightBrow = new THREE.Mesh(browGeo, hairMat);
    rightBrow.position.set(0.18, 0.25, 0.47);
    headRig.add(leftBrow, rightBrow);

    // Animated Cartoon Mouth (scales on Y when speaking!)
    const mouthGeo = new THREE.CapsuleGeometry(0.042, 0.15, 8, 16);
    mouthGeo.rotateZ(Math.PI / 2);
    const mouth = new THREE.Mesh(mouthGeo, mouthMat);
    mouth.position.set(0, -0.22, 0.46);
    mouth.scale.set(1, 0.45, 0.7);
    headRig.add(mouth);

    // Subtle pointer fallback when webcam isn't tracking
    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 1.4;
      pointerY = -((e.clientY - rect.top) / rect.height - 0.5) * 1.0;
    };
    container.addEventListener("pointermove", onPointerMove);

    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 340;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    const clock = new THREE.Clock();
    let rafId = 0;
    let smoothYaw = 0;
    let smoothPitch = 0;

    const animate = () => {
      const t = clock.getElapsedTime();
      const mode = stateRef.current;
      const tracked = faceTargetRef.current;

      // Halo & rim color shifts cleanly by interview state
      if (mode === "failed") {
        haloMat.color.setHex(0xef4444);
        haloMat.emissive.setHex(0xb91c1c);
        rimLight.color.setHex(0xef4444);
      } else if (mode === "evaluating") {
        haloMat.color.setHex(0xf59e0b);
        haloMat.emissive.setHex(0xb45309);
        rimLight.color.setHex(0xf59e0b);
      } else if (mode === "speaking") {
        haloMat.color.setHex(0x2dd4bf);
        haloMat.emissive.setHex(0x0f766e);
        rimLight.color.setHex(0x14b8a6);
      } else {
        haloMat.color.setHex(0x38bdf8);
        haloMat.emissive.setHex(0x0284c7);
        rimLight.color.setHex(0x14b8a6);
      }

      // Continuous gaze & head tracking toward user's face (or pointer fallback)
      const desiredX = tracked ? tracked.x : pointerX;
      const desiredY = tracked ? tracked.y : pointerY;
      const clampedX = Math.max(-1, Math.min(1, desiredX));
      const clampedY = Math.max(-1, Math.min(1, desiredY));

      if (!reduceMotion) {
        smoothYaw += (clampedX * 0.42 - smoothYaw) * 0.14;
        smoothPitch += (-clampedY * 0.28 - smoothPitch) * 0.14;

        // Gentle breathing + attentive listening nod
        characterGroup.position.y = Math.sin(t * 1.6) * 0.025;
        const listeningNod =
          mode === "listening" ? Math.sin(t * 1.8) * 0.035 : 0;

        headRig.rotation.y = smoothYaw;
        headRig.rotation.x = smoothPitch + listeningNod;
        headRig.rotation.z = -smoothYaw * 0.12;

        // Pupils track slightly faster & further so the cartoon character visibly stares at the candidate!
        const eyeYaw = clampedX * 0.34;
        const eyePitch = -clampedY * 0.24;
        leftEye.eyeLookGroup.rotation.y = eyeYaw;
        leftEye.eyeLookGroup.rotation.x = eyePitch;
        rightEye.eyeLookGroup.rotation.y = eyeYaw;
        rightEye.eyeLookGroup.rotation.x = eyePitch;

        // Natural periodic blink every ~3.6 seconds
        const blinkCycle = t % 3.6;
        const blinkClose =
          blinkCycle > 3.44 ? Math.sin(((blinkCycle - 3.44) / 0.16) * Math.PI) : 0;
        const lidAngle = -Math.PI * 0.42 + blinkClose * (Math.PI * 0.46);
        leftEye.lid.rotation.x = lidAngle;
        rightEye.lid.rotation.x = lidAngle;

        // Eyebrow expression
        if (mode === "failed") {
          leftBrow.position.y = 0.22;
          rightBrow.position.y = 0.22;
          leftBrow.rotation.z = -0.22;
          rightBrow.rotation.z = 0.22;
        } else if (mode === "speaking" || mode === "listening") {
          const browLift = mode === "speaking" ? Math.abs(Math.sin(t * 3.2)) * 0.02 : 0.012;
          leftBrow.position.y = 0.255 + browLift;
          rightBrow.position.y = 0.255 + browLift;
          leftBrow.rotation.z = 0.05;
          rightBrow.rotation.z = -0.05;
        } else {
          leftBrow.position.y = 0.25;
          rightBrow.position.y = 0.25;
          leftBrow.rotation.z = 0;
          rightBrow.rotation.z = 0;
        }

        // Lip-sync mouth animation while speaking
        if (mode === "speaking") {
          const talkOpen =
            0.45 +
            Math.abs(Math.sin(t * 11.5)) * 1.15 +
            Math.abs(Math.cos(t * 6.3)) * 0.45;
          mouth.scale.y += (talkOpen - mouth.scale.y) * 0.35;
          mouth.scale.x = 0.92 + Math.sin(t * 9) * 0.08;
        } else if (mode === "failed") {
          mouth.scale.y += (0.35 - mouth.scale.y) * 0.2;
          mouth.scale.x = 0.85;
        } else {
          mouth.scale.y += (0.42 - mouth.scale.y) * 0.2;
          mouth.scale.x = 1.05;
        }

        halo.rotation.z = t * (mode === "evaluating" ? 1.1 : 0.2);
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      container.removeEventListener("pointermove", onPointerMove);
      resizeObserver.disconnect();
      deskGeo.dispose();
      deskMat.dispose();
      haloGeo.dispose();
      haloMat.dispose();
      torsoGeo.dispose();
      shirtGeo.dispose();
      tieGeo.dispose();
      neckGeo.dispose();
      headGeo.dispose();
      hairCapGeo.dispose();
      hairSwoopGeo.dispose();
      earGeo.dispose();
      noseGeo.dispose();
      cheekGeo.dispose();
      browGeo.dispose();
      mouthGeo.dispose();
      [leftEye, rightEye].forEach((e) => {
        e.eyeballGeo.dispose();
        e.irisGeo.dispose();
        e.pupilGeo.dispose();
        e.glintGeo.dispose();
        e.lidGeo.dispose();
      });
      skinMat.dispose();
      hairMat.dispose();
      blazerMat.dispose();
      shirtMat.dispose();
      tieMat.dispose();
      scleraMat.dispose();
      irisMat.dispose();
      pupilMat.dispose();
      mouthMat.dispose();
      cheekMat.dispose();
      renderer.dispose();
    };
  }, [webglError]);

  const badgeText =
    avatarState === "speaking"
      ? "Speaking Question"
      : avatarState === "listening"
      ? faceTarget
        ? "Tracking Face & Gaze"
        : "Listening & Monitoring"
      : avatarState === "evaluating"
      ? "Evaluating Answer"
      : avatarState === "failed"
      ? "Session Failed"
      : "Ready";

  const dotColor =
    avatarState === "failed"
      ? "bg-red-500"
      : avatarState === "evaluating"
      ? "bg-amber-400"
      : avatarState === "speaking"
      ? "bg-teal-400"
      : "bg-sky-400";

  return (
    <div className="relative h-[290px] w-full overflow-hidden rounded-2xl border border-[#1e2d3d] bg-[#0b121b] sm:h-[340px]">
      {webglError ? (
        <div className="flex h-full flex-col items-center justify-center p-6 text-center text-slate-200">
          <div className="h-20 w-20 rounded-full border-2 border-teal-400/60 bg-teal-500/15" />
          <p className="mt-4 text-sm font-semibold">{interviewerLabel}</p>
          <p className="mt-1 text-xs text-slate-400">
            3D WebGL stage unavailable on this device — continuing in standard
            interviewer mode.
          </p>
        </div>
      ) : (
        <div
          ref={containerRef}
          aria-label={`3D Cartoon Interviewer: ${interviewerLabel} (${badgeText})`}
          className="h-full w-full"
        />
      )}

      {/* Corner HUD */}
      <div className="pointer-events-none absolute left-3.5 top-3.5 flex flex-wrap items-center gap-2 rounded-full border border-white/10 bg-slate-950/75 px-3 py-1 text-xs font-medium text-slate-100 backdrop-blur-md">
        <span className={`h-2 w-2 rounded-full ${dotColor}`} aria-hidden="true" />
        <span>{interviewerLabel}</span>
        {interviewerSubtitle ? (
          <span className="hidden text-slate-400 sm:inline">
            · {interviewerSubtitle}
          </span>
        ) : null}
        <span className="text-teal-300">· {badgeText}</span>
      </div>

      <div className="pointer-events-none absolute bottom-3 left-3.5 flex items-center gap-2">
        <span className="rounded-md bg-slate-950/70 px-2.5 py-1 text-[11px] font-medium text-slate-300 backdrop-blur-xs">
          3D Cartoon Interviewer
        </span>
        {eyeWarningCount > 0 ? (
          <span className="rounded-md bg-amber-500/90 px-2.5 py-1 text-[11px] font-semibold text-slate-950">
            Gaze Warnings: {eyeWarningCount}/3
          </span>
        ) : null}
      </div>
    </div>
  );
}
