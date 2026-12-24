import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { createClient } from "@supabase/supabase-js";
import "./style.css";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabasePublishableKey);

const originalLetter = `Hello, Love!

I just want to take a moment to remind you how much I love you. And when I say I love you, I mean it more than words could ever explain. You're honestly one of the best things that has ever happened to me, and if there's one gift I'm most thankful for this Christmas, it's YOU. No expensive presents, no fancy surprises, nothing could ever compare to having you in my life. You're my favorite blessing, my favorite person, and sometimes my favorite headache, too. HAHAHA!

I know we're not celebrating Christmas together this year, and believe me, I wish we were. I wish I could be beside you, hold you close, kiss you, and annoy you in person instead of doing it from a distance. But even though we're miles apart, I hope you can still feel my warmth wherever you go. I hope you feel my love in the little things, in the quiet moments, and even on days when we don't get to talk as much. I may not be physically there to hug you, but I hope my love makes you feel like you're never alone.

Also, love, please be patient with me, okay? I know I don't always get things right, and I'm sorry if I've given you reasons to overthink lately. I never want to make you feel worried, confused, or unsure about us. Sometimes things might not come across the way I intend them to, but please rest assured that I'm okay, I'm happy, and you don't have to worry about me. I hope you won't let your thoughts bully you into believing things that aren't true. HAHAHA! I want you to have peace of mind, especially when it comes to me. I want you to feel secure in what we have because I genuinely cherish you and us.

I miss you so much. And I mean SO MUCH. It's actually getting ridiculous at this point. If missing you were a profession, I would probably be employee of the month every single month. HAHAHA! I miss your hugs, your kisses, your presence, your voice, and all the little things that make you YOU. I wish I could skip all these days and fast-forward to the moment I finally get to see you again.

But until that day comes, please remember that distance doesn't change how much I love you. Not being together this Christmas doesn't make you any less special to me. You're still the person I want to share my happiness with, the person I want to tell random stories to, the person I want to laugh with, and the person I want beside me through life's beautiful and difficult moments.

Thank you for being part of my life. Thank you for loving me, for staying, and for giving me reasons to smile even on ordinary days. I hope you never forget how special you are to me. I may not always be the sweetest or the most expressive person, but I hope my actions and the way I love you will always remind you that you're important to me.

This Christmas, my wish is simple: I hope we continue to grow together, understand each other better, become more patient with one another, and never get tired of choosing each other. I don't expect us to be perfect. I just want us to keep trying, keep communicating, and keep loving each other even when things get a little messy.

Merry Christmas, my love! ❤️

I hope you feel loved today and every day. Wherever you are, I hope a little piece of my warmth reaches you. Take care of yourself for me, eat properly, get enough rest, and don't forget that someone out here is missing you like crazy.

I love you so much, my poging papi jowa. You're the best Christmas gift I could ever ask for, and I'm so lucky that I get to call you mine.

See you soon, baby. I'm saving all my hugs and kisses for you. And just so you know, there's no escaping them when we finally meet. HAHAHA!

I love you, always and in all ways. ❤️

Love,
Red`;

const initialPhotos = Array(10).fill("");
const BUCKET = "christmas-photos";

function App() {
  const [letter, setLetter] = useState(
    () => localStorage.getItem("christmas-letter") || originalLetter
  );
  const [photos, setPhotos] = useState(initialPhotos);
  const [photosLoaded, setPhotosLoaded] = useState(false);
  const [opened, setOpened] = useState(false);
  const [unfolded, setUnfolded] = useState(false);
  const [editing, setEditing] = useState(window.location.pathname === "/admin");
  const [typed, setTyped] = useState(false);
  const [session, setSession] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");

  useEffect(() => {
    let alive = true;
    supabase.auth.getSession().then(({ data, error }) => {
      if (!alive) return;
      if (error) console.error(error);
      setSession(data?.session || null);
      setAuthReady(true);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setAuthReady(true);
    });
    return () => {
      alive = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    localStorage.setItem("christmas-letter", letter);
  }, [letter]);

  useEffect(() => {
    let alive = true;
    async function loadPhotos() {
      const { data, error } = await supabase
        .from("christmas_photos")
        .select("slot, storage_path")
        .order("slot", { ascending: true });
      if (error) {
        console.error("Could not load shared photos:", error);
        if (alive) setStatus("Photos could not be loaded. Please check the Supabase setup.");
      } else if (alive) {
        const next = [...initialPhotos];
        for (const row of data || []) {
          if (row.slot >= 0 && row.slot < 10 && row.storage_path) {
            const { data: publicData } = supabase.storage.from(BUCKET).getPublicUrl(row.storage_path);
            next[row.slot] = publicData.publicUrl;
          }
        }
        setPhotos(next);
      }
      if (alive) setPhotosLoaded(true);
    }
    loadPhotos();
    return () => { alive = false; };
  }, []);

  async function handleLogin(event) {
    event.preventDefault();
    setBusy(true);
    setStatus("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) setStatus(error.message);
    else setStatus("Signed in. You can now manage your photos.");
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setStatus("You have signed out.");
  }

  function compressImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Could not read this image."));
      reader.onload = () => {
        const image = new Image();
        image.onerror = () => reject(new Error("This image could not be opened."));
        image.onload = () => {
          const maxSide = 1200;
          const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(image.width * scale));
          canvas.height = Math.max(1, Math.round(image.height * scale));
          const context = canvas.getContext("2d");
          if (!context) return reject(new Error("Image processing is unavailable."));
          context.fillStyle = "#ffffff";
          context.fillRect(0, 0, canvas.width, canvas.height);
          context.drawImage(image, 0, 0, canvas.width, canvas.height);
          canvas.toBlob(
            blob => blob ? resolve(blob) : reject(new Error("Could not compress this image.")),
            "image/jpeg",
            0.75
          );
        };
        image.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  async function uploadPhoto(index, file) {
    if (!file) return;
    if (!session) {
      alert("Please sign in at /admin before uploading photos.");
      return;
    }
    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }
    setBusy(true);
    setStatus(`Uploading photo ${index + 1}...`);
    try {
      const blob = await compressImage(file);
      const path = `photo-${index + 1}.jpg`;
      const { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(path, blob, { upsert: true, contentType: "image/jpeg", cacheControl: "3600" });
      if (uploadError) throw uploadError;
      const { error: rowError } = await supabase
        .from("christmas_photos")
        .upsert({ slot: index, storage_path: path, updated_at: new Date().toISOString() });
      if (rowError) throw rowError;
      const { data: publicData } = supabase.storage.from(BUCKET).getPublicUrl(path);
      setPhotos(current => {
        const next = [...current];
        next[index] = `${publicData.publicUrl}?v=${Date.now()}`;
        return next;
      });
      setStatus(`Photo ${index + 1} uploaded. Everyone can now see it.`);
    } catch (error) {
      console.error(error);
      setStatus(`Upload failed: ${error.message || "Please check your Supabase policies."}`);
      alert(`Photo upload failed: ${error.message || "Please check your Supabase setup."}`);
    } finally {
      setBusy(false);
    }
  }

  async function resetEverything() {
    if (!confirm("Reset the letter and remove all 10 shared photos? This affects everyone who opens the link.")) return;
    setBusy(true);
    try {
      const paths = Array.from({ length: 10 }, (_, i) => `photo-${i + 1}.jpg`);
      const { error: storageError } = await supabase.storage.from(BUCKET).remove(paths);
      if (storageError) throw storageError;
      const { error: tableError } = await supabase.from("christmas_photos").delete().gte("slot", 0);
      if (tableError) throw tableError;
      setLetter(originalLetter);
      setPhotos(initialPhotos);
      setStatus("The letter was reset and shared photos were removed.");
    } catch (error) {
      console.error(error);
      setStatus(`Could not reset everything: ${error.message}`);
    } finally {
      setBusy(false);
    }
  }

  function openEnvelope() {
    if (opened) return;
    setOpened(true);
    setTimeout(() => setUnfolded(true), 1300);
    setTimeout(() => setTyped(true), 2300);
  }

  const paragraphs = letter.split("\n\n");

  if (editing) {
    if (!authReady) {
      return <main className="admin"><section className="editor-card"><p>Loading secure admin...</p></section></main>;
    }
    if (!session) {
      return (
        <main className="admin">
          <div className="admin-header">
            <span>🎄 CHRISTMAS STUDIO</span>
            <h1>Admin Sign In</h1>
            <p>Sign in to upload and manage your shared Christmas photos.</p>
          </div>
          <section className="editor-card">
            <form onSubmit={handleLogin}>
              <label className="field-label" htmlFor="admin-email">EMAIL</label>
              <input id="admin-email" className="letter-editor" type="email" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="username" />
              <label className="field-label" htmlFor="admin-password">PASSWORD</label>
              <input id="admin-password" className="letter-editor" type="password" value={password} onChange={e => setPassword(e.target.value)} required autoComplete="current-password" />
              <button className="gold-button" type="submit" disabled={busy}>{busy ? "Signing in..." : "Sign in"}</button>
            </form>
            {status && <p className="hint">{status}</p>}
          </section>
        </main>
      );
    }
    return (
      <main className="admin">
        <div className="admin-header">
          <span>🎄 CHRISTMAS STUDIO</span>
          <h1>Your Christmas Letter</h1>
          <p>Edit your message and add your favorite memories.</p>
        </div>
        <section className="editor-card">
          <label className="field-label">YOUR LETTER</label>
          <textarea className="letter-editor" value={letter} onChange={e => setLetter(e.target.value)} />
          <p className="hint">Your letter text is saved in this browser. The photos below are shared online.</p>
        </section>
        <section className="editor-card">
          <label className="field-label">YOUR 10 CHRISTMAS MEMORIES</label>
          <div className="upload-grid">
            {photos.map((photo, index) => (
              <label className="upload-slot" key={index}>
                {photo ? <img src={photo} alt={`Memory ${index + 1}`} /> : <span className="upload-placeholder"><b>＋</b> Photo {index + 1}</span>}
                <input type="file" accept="image/*" disabled={busy || !photosLoaded} onChange={e => { uploadPhoto(index, e.target.files[0]); e.target.value = ""; }} />
              </label>
            ))}
          </div>
          <p className="hint">Choose up to 10 pictures. Select a photo again to replace it. Uploaded photos are visible to anyone with your letter link.</p>
        </section>
        <div className="admin-actions">
          <button className="gold-button" disabled={busy} onClick={() => { setEditing(false); window.history.pushState({}, "", "/"); }}>Preview Christmas Letter ✨</button>
          <button className="plain-button" disabled={busy} onClick={resetEverything}>Reset everything</button>
          <button className="plain-button" disabled={busy} onClick={handleLogout}>Sign out</button>
        </div>
        {status && <p className="admin-note" role="status">{status}</p>}
        <p className="admin-note">Photos are stored in Supabase and shared with visitors. Only an authenticated admin can upload, replace, or delete them.</p>
      </main>
    );
  }

  return (
    <main className="christmas-page">
      <div className="snow" aria-hidden="true">
        {Array.from({ length: 45 }, (_, i) => (
          <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i * 0.73) % 12}s`, animationDuration: `${8 + (i % 9)}s`, opacity: 0.35 + (i % 6) / 10 }} />
        ))}
      </div>
      <div className="glow glow-one" />
      <div className="glow glow-two" />
      <header className="hero">
        <div className="tiny-stars">✦　❄　✧　❄　✦</div>
        <p className="eyebrow">A LITTLE CHRISTMAS MAGIC</p>
        <h1>A Christmas Letter</h1>
        <p className="subtitle">Made with love, just for you.</p>
      </header>
      {!opened && (
        <section className="envelope-scene">
          <p className="instruction">You have a special letter waiting...</p>
          <button className="envelope-button" onClick={openEnvelope} aria-label="Open your Christmas letter">
            <div className="envelope"><div className="envelope-back" /><div className="envelope-paper"><span>For my favorite person</span><b>❤️</b></div><div className="envelope-front" /><div className="envelope-flap" /><div className="wax-seal">R</div></div>
          </button>
          <p className="open-caption">OPEN YOUR LETTER ♡</p>
        </section>
      )}
      {opened && (
        <section className="letter-stage">
          <div className={`letter-paper ${unfolded ? "unfolded" : ""}`}>
            <div className="paper-decoration">✦　❄　✦</div>
            <div className="letter-content">
              <h2>To my poging jowa</h2>
              {typed && paragraphs.map((paragraph, index) => (
                <p className="letter-paragraph" key={index} style={{ animationDelay: `${index * 0.65}s` }}>{paragraph}</p>
              ))}
              {typed && (
                <>
                  <div className="photo-gallery">
                    {photos.map((photo, index) => photo && (
                      <figure className="polaroid" key={index} style={{ "--rotation": `${index % 2 ? 3 : -3}deg`, animationDelay: `${index * 0.25}s` }}>
                        <img src={photo} alt={`Our memory ${index + 1}`} />
                        <figcaption>Our little memory ♡</figcaption>
                      </figure>
                    ))}
                  </div>
                  <div className="signature"><span>With all my love,</span><strong>Red ❤️</strong></div>
                  <div className="ending">MERRY CHRISTMAS, MY LOVE ✨</div>
                </>
              )}
            </div>
          </div>
          <button className="replay-button" onClick={() => { setOpened(false); setUnfolded(false); setTyped(false); window.scrollTo({ top: 0, behavior: "smooth" }); }}>↻ Experience it again</button>
        </section>
      )}
      <footer>MADE WITH LOVE BY RED · MERRY CHRISTMAS ❤️</footer>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
