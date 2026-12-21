"use client";

import { useEffect, useState } from "react";
import type { User } from "firebase/auth";

/* ============================================================================
 * The careers-portal account: a Firebase sign-in plus an applicants/{uid}
 * profile (name, contact details, CV and cover letter on file).
 * ========================================================================== */

export interface ApplicantProfile {
  name?: string;
  email?: string;
  phone?: string;
  location?: string;
  discipline?: string;
  experience?: string;
  availability?: string;
  linkedin?: string;
  headline?: string;
  coverLetter?: string;
  cvPath?: string;
  cvName?: string;
  coverLetterPath?: string;
  coverLetterName?: string;
}

export function useApplicant() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<ApplicantProfile | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let unsubAuth: (() => void) | undefined;
    let unsubDoc: (() => void) | undefined;
    (async () => {
      const [{ onAuthStateChanged }, { doc, onSnapshot }, { auth, db }] = await Promise.all([
        import("firebase/auth"),
        import("firebase/firestore"),
        import("@/lib/firebase/client"),
      ]);
      unsubAuth = onAuthStateChanged(auth(), (u) => {
        setUser(u);
        unsubDoc?.();
        if (!u) {
          setProfile(null);
          setReady(true);
          return;
        }
        unsubDoc = onSnapshot(
          doc(db(), "applicants", u.uid),
          (s) => {
            setProfile(s.exists() ? (s.data() as ApplicantProfile) : { email: u.email ?? "", name: u.displayName ?? "" });
            setReady(true);
          },
          () => {
            setProfile({ email: u.email ?? "" });
            setReady(true);
          },
        );
      });
    })();
    return () => {
      unsubAuth?.();
      unsubDoc?.();
    };
  }, []);

  return { user, profile, ready };
}

/** Uploads a CV or cover letter into the applicant's own folder; returns its storage path. */
export async function uploadApplicantFile(uid: string, kind: "cv" | "cover-letter", file: File) {
  const [{ ref, uploadBytes }, { storage }] = await Promise.all([import("firebase/storage"), import("@/lib/firebase/client")]);
  const safe = file.name.replace(/[^\w.-]+/g, "_").slice(-80);
  const path = `applicants/${uid}/${kind}-${Date.now()}-${safe}`;
  await uploadBytes(ref(storage(), path), file, { contentType: file.type });
  return path;
}

export async function saveApplicant(uid: string, data: ApplicantProfile) {
  const [{ doc, serverTimestamp, setDoc }, { db }] = await Promise.all([import("firebase/firestore"), import("@/lib/firebase/client")]);
  const clean = Object.fromEntries(Object.entries(data).filter(([, v]) => v !== undefined));
  await setDoc(doc(db(), "applicants", uid), { ...clean, updatedAt: serverTimestamp() }, { merge: true });
}

export async function openApplicantFile(path: string) {
  const [{ getDownloadURL, ref }, { storage }] = await Promise.all([import("firebase/storage"), import("@/lib/firebase/client")]);
  window.open(await getDownloadURL(ref(storage(), path)), "_blank", "noopener");
}

export const CV_MAX_MB = 8;
export const DOC_ACCEPT = ".pdf,.doc,.docx";
export const DOC_TYPES = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
