
import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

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

const PHOTO_DB_NAME = "christmas-letter-db";
const PHOTO_STORE_NAME = "saved";

function openPhotoDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(PHOTO_DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(PHOTO_STORE_NAME)) {
        db.createObjectStore(PHOTO_STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function readSavedPhotos() {
  const db = await openPhotoDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(PHOTO_STORE_NAME, "readonly");
    const request = transaction.objectStore(PHOTO_STORE_NAME).get("photos");
    request.onsuccess = () => {
      db.close();
      resolve(request.result || null);
    };
    request.onerror = () => {
      db.close();
      reject(request.error);
    };
  });
}

async function savePhotosToDB(photos) {
  const db = await openPhotoDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(PHOTO_STORE_NAME, "readwrite");
    transaction.objectStore(PHOTO_STORE_NAME).put(photos, "photos");
    transaction.oncomplete = () => {
      db.close();
      resolve();
    };
    transaction.onerror = () => {
      db.close();
      reject(transaction.error);
    };
    transaction.onabort = () => {
      db.close();
      reject(transaction.error || new Error("Photo save was cancelled."));
    };
  });
}


function App() {
  const [letter, setLetter] = useState(
    () => localStorage.getItem("christmas-letter") || originalLetter
  );
  const [photos, setPhotos] = useState(initialPhotos);
  const [photosLoaded, setPhotosLoaded] = useState(false);
  const [opened, setOpened] = useState(false);
  const [unfolded, setUnfolded] = useState(false);
  const [editing, setEditing] = useState(
    window.location.pathname === "/admin"
  );
  const [typed, setTyped] = useState(false);

  useEffect(() => {
    localStorage.setItem("christmas-letter", letter);
  }, [letter]);

  // Load photos from IndexedDB and migrate older localStorage photos if present.
  useEffect(() => {
    let cancelled = false;

    async function loadPhotos() {
      try {
        let savedPhotos = await readSavedPhotos();

        if (!savedPhotos) {
          try {
            const oldPhotos = JSON.parse(localStorage.getItem("christmas-photos") || "null");
            if (Array.isArray(oldPhotos)) {
              savedPhotos = oldPhotos;
              await savePhotosToDB(oldPhotos);
            }
          } catch (migrationError) {
            console.warn("Could not migrate older photos:", migrationError);
          }
        }

        if (!cancelled) {
          setPhotos(
            Array.isArray(savedPhotos) && savedPhotos.length === 10
              ? savedPhotos
              : initialPhotos
          );
        }
      } catch (error) {
        console.error("Could not load saved photos:", error);
        if (!cancelled) {
          alert("Saved photos could not be loaded. Please check your browser storage settings.");
        }
      } finally {
        if (!cancelled) setPhotosLoaded(true);
      }
    }

    loadPhotos();
    return () => { cancelled = true; };
  }, []);

  // Save changes only after the initial database load is complete.
  useEffect(() => {
    if (!photosLoaded) return;

    savePhotosToDB(photos).catch(error => {
      console.error("Photos could not be saved:", error);
      alert("A photo could not be saved. Please try a smaller image or another browser.");
    });
  }, [photos, photosLoaded]);

  function openEnvelope() {
    if (opened) return;
    setOpened(true);
    setTimeout(() => setUnfolded(true), 1300);
    setTimeout(() => setTyped(true), 2300);
  }

  async function uploadPhoto(index, file) {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }

    try {
      // Resize and compress each image before saving it.
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("Could not read this image."));
        reader.readAsDataURL(file);
      });

      const image = await new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error("This image could not be opened."));
        img.src = dataUrl;
      });

      const maxSide = 1000;
      const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));

      const context = canvas.getContext("2d");
      if (!context) throw new Error("Image processing is unavailable.");

      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);

      // JPEG compression reduces the amount of space each photo needs.
      const compressedPhoto = canvas.toDataURL("image/jpeg", 0.68);

      setPhotos(current => {
        const next = [...current];
        next[index] = compressedPhoto;
        return next;
      });
    } catch (error) {
      console.error(error);
      alert("This picture could not be added. Please try another image.");
    }
  }

  const paragraphs = letter.split("\n\n");

  if (editing) {
    return (
      <main className="admin">
        <div className="admin-header">
          <span>🎄 CHRISTMAS STUDIO</span>
          <h1>Your Christmas Letter</h1>
          <p>Edit your message and add your favorite memories.</p>
        </div>

        <section className="editor-card">
          <label className="field-label">YOUR LETTER</label>
          <textarea
            className="letter-editor"
            value={letter}
            onChange={e => setLetter(e.target.value)}
          />
          <p className="hint">Your edits are saved automatically in this browser.</p>
        </section>

        <section className="editor-card">
          <label className="field-label">YOUR 10 CHRISTMAS MEMORIES</label>
          <div className="upload-grid">
            {photos.map((photo, index) => (
              <label className="upload-slot" key={index}>
                {photo ? (
                  <img src={photo} alt={`Memory ${index + 1}`} />
                ) : (
                  <span className="upload-placeholder">
                    <b>＋</b> Photo {index + 1}
                  </span>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={e => uploadPhoto(index, e.target.files[0])}
                />
              </label>
            ))}
          </div>
          <p className="hint">Choose up to 10 pictures. Select a photo again to replace it.</p>
        </section>

        <div className="admin-actions">
          <button className="gold-button" onClick={() => {
            setEditing(false);
            window.history.pushState({}, "", "/");
          }}>
            Preview Christmas Letter ✨
          </button>
          <button className="plain-button" onClick={() => {
            if (confirm("Reset the letter and remove all 10 photos?")) {
              setLetter(originalLetter);
              setPhotos(initialPhotos);
            }
          }}>
            Reset everything
          </button>
        </div>
        <p className="admin-note">
          Your letter and photos are saved in this browser. Photos use IndexedDB for more storage space.
          They will not automatically appear on another device unless cloud storage is added.
        </p>
      </main>
    );
  }

  return (
    <main className="christmas-page">
      <div className="snow" aria-hidden="true">
        {Array.from({ length: 45 }, (_, i) => (
          <i key={i} style={{
            left: `${(i * 37) % 100}%`,
            animationDelay: `${(i * 0.73) % 12}s`,
            animationDuration: `${8 + (i % 9)}s`,
            opacity: 0.35 + (i % 6) / 10
          }} />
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
          <button className="envelope-button" onClick={openEnvelope}
            aria-label="Open your Christmas letter">
            <div className="envelope">
              <div className="envelope-back" />
              <div className="envelope-paper">
                <span>For my favorite person</span>
                <b>❤️</b>
              </div>
              <div className="envelope-front" />
              <div className="envelope-flap" />
              <div className="wax-seal">R</div>
            </div>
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
                <p
                  className="letter-paragraph"
                  key={index}
                  style={{ animationDelay: `${index * 0.65}s` }}
                >
                  {paragraph}
                </p>
              ))}
              {typed && (
                <>
                  <div className="photo-gallery">
                    {photos.map((photo, index) => photo && (
                      <figure className="polaroid" key={index}
                        style={{ "--rotation": `${index % 2 ? 3 : -3}deg`, animationDelay: `${index * 0.25}s` }}>
                        <img src={photo} alt={`Our memory ${index + 1}`} />
                        <figcaption>Our little memory ♡</figcaption>
                      </figure>
                    ))}
                  </div>
                  <div className="signature">
                    <span>With all my love,</span>
                    <strong>Red ❤️</strong>
                  </div>
                  <div className="ending">MERRY CHRISTMAS, MY LOVE ✨</div>
                </>
              )}
            </div>
          </div>
          <button className="replay-button" onClick={() => {
            setOpened(false);
            setUnfolded(false);
            setTyped(false);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}>
            ↻ Experience it again
          </button>
        </section>
      )}

      <footer>MADE WITH LOVE BY RED · MERRY CHRISTMAS ❤️</footer>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
