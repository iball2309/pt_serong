import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Star, Send, MessageCircle, LoaderCircle, AlertCircle } from "lucide-react";
import { supabase } from "./lib/supabase";

const STITCH_URL = "/stitch/code.html";

function StarRating({ value, onChange, readOnly = false }) {
  return (
    <div className="stars" aria-label={`${value} dari 5 bintang`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          className={`star ${n <= value ? "selected" : ""}`}
          onClick={() => !readOnly && onChange?.(n)}
          disabled={readOnly}
          aria-label={`${n} bintang`}
          aria-pressed={!readOnly ? value === n : undefined}
        >
          <Star size={readOnly ? 15 : 23} fill={n <= value ? "currentColor" : "none"} />
        </button>
      ))}
    </div>
  );
}

function formatDate(value) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric", month: "long", year: "numeric"
  }).format(new Date(value));
}

export default function App() {
  const [stitchHeight, setStitchHeight] = useState(5200);
  const [reviewMountNode, setReviewMountNode] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState({ type: "", text: "" });
  const [form, setForm] = useState({ name: "", rating: 5, comment: "" });

  useEffect(() => {
    function onStitchMessage(event) {
      if (event.origin !== window.location.origin || event.data?.type !== "SORONG_STITCH_HEIGHT") return;
      const height = Number(event.data.height);
      if (Number.isFinite(height) && height > 1000) setStitchHeight(height);
    }
    window.addEventListener("message", onStitchMessage);
    return () => window.removeEventListener("message", onStitchMessage);
  }, []);

  useEffect(() => {
    let active = true;
    async function loadReviews() {
      if (!supabase) {
        setLoading(false);
        return;
      }
      const { data, error } = await supabase
        .from("reviews")
        .select("id, name, rating, comment, created_at")
        .order("created_at", { ascending: false })
        .limit(50);
      if (!active) return;
      if (error) {
        setNotice({ type: "error", text: "Ulasan belum dapat dimuat. Periksa konfigurasi Supabase." });
      } else {
        setReviews(data ?? []);
      }
      setLoading(false);
    }
    loadReviews();
    return () => { active = false; };
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();

    const name = form.name.trim();
    const comment = form.comment.trim();
    if (name.length < 2 || comment.length < 5) {
      setNotice({ type: "error", text: "Nama minimal 2 karakter dan ulasan minimal 5 karakter." });
      return;
    }
    if (!supabase) {
      setNotice({ type: "error", text: "Supabase belum terhubung. Isi URL dan anon key di file .env terlebih dahulu." });
      return;
    }

    setSubmitting(true);
    const { data, error } = await supabase
      .from("reviews")
      .insert({ name, rating: form.rating, comment })
      .select("id, name, rating, comment, created_at")
      .single();

    if (error) {
      console.error(error);
      setNotice({ type: "error", text: "Ulasan gagal dikirim. Silakan coba kembali." });
    } else {
      setReviews((current) => [data, ...current]);
      setForm({ name: "", rating: 5, comment: "" });
      setNotice({ type: "success", text: "Terima kasih! Ulasan kamu berhasil dikirim." });
    }
    setSubmitting(false);
  }

  return (
    <>
      <div className="stitch-frame-wrap">
        <iframe
          className="stitch-frame"
          title="PT. Sorong Energi Tbk. — Company Profile"
          src={STITCH_URL}
          onLoad={(event) => {
            const frameDocument = event.currentTarget.contentDocument;
            const mountNode = frameDocument?.getElementById("react-reviews-mount");
            if (!mountNode) return;
            document.querySelectorAll('link[rel="stylesheet"]').forEach((source) => {
              const stylesheet = frameDocument.createElement("link");
              stylesheet.rel = "stylesheet";
              stylesheet.href = source.href;
              frameDocument.head.appendChild(stylesheet);
            });
            document.querySelectorAll("style").forEach((source) => {
              const style = frameDocument.createElement("style");
              style.textContent = source.textContent;
              frameDocument.head.appendChild(style);
            });
            setReviewMountNode(mountNode);
          }}
          scrolling="no"
          style={{ height: `${stitchHeight}px` }}
        />
      </div>

      {reviewMountNode && createPortal(
      <section className="reviews-section" id="ulasan">
        <div className="reviews-container">
          <div className="section-heading">
            <span className="eyebrow">CUSTOMER FEEDBACK</span>
            <h2>Ulasan Pengunjung</h2>
            <p>Kami menghargai setiap masukan dan pengalaman yang dibagikan oleh pengunjung.</p>
          </div>

          <div className="reviews-grid">
            <form className="review-form" onSubmit={handleSubmit}>
              <div className="form-title">
                <MessageCircle size={21} />
                <h3>Bagikan Ulasan Anda</h3>
              </div>
              <label htmlFor="review-name">Nama</label>
              <input
                id="review-name"
                type="text"
                maxLength="100"
                placeholder="Masukkan nama Anda"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />

              <label>Rating</label>
              <div className="rating-control">
                <StarRating value={form.rating} onChange={(rating) => setForm({ ...form, rating })} />
                <span>{form.rating}/5</span>
              </div>

              <label htmlFor="review-comment">Ulasan</label>
              <textarea
                id="review-comment"
                rows="5"
                maxLength="2000"
                placeholder="Tuliskan pengalaman atau masukan Anda..."
                value={form.comment}
                onChange={(e) => setForm({ ...form, comment: e.target.value })}
                required
              />

              {notice.text && (
                <div className={`notice ${notice.type}`} role="status">
                  {notice.type === "error" && <AlertCircle size={17} />}
                  {notice.text}
                </div>
              )}

              <button className="submit-button" type="submit" disabled={submitting}>
                {submitting ? <LoaderCircle className="spin" size={18} /> : <Send size={17} />}
                {submitting ? "Mengirim..." : "Kirim Ulasan"}
              </button>
              <small className="privacy-note">Ulasan akan ditampilkan secara publik setelah berhasil dikirim.</small>
            </form>

            <div className="review-list-panel">
              <div className="list-heading">
                <div>
                  <h3>Ulasan Terbaru</h3>
                  <p>{reviews.length} ulasan pengunjung</p>
                </div>
              </div>

              {loading ? (
                <div className="empty-state"><LoaderCircle className="spin" /> Memuat ulasan...</div>
              ) : reviews.length === 0 ? (
                <div className="empty-state">
                  <MessageCircle size={32} />
                  <strong>Belum ada ulasan</strong>
                  <span>Jadilah pengunjung pertama yang memberikan ulasan.</span>
                </div>
              ) : (
                <div className="review-list">
                  {reviews.map((review) => (
                    <article className="review-card" key={review.id}>
                      <div className="review-card-top">
                        <div className="avatar">{(review.name || "P").charAt(0).toUpperCase()}</div>
                        <div className="review-author">
                          <strong>{review.name}</strong>
                          <time dateTime={review.created_at}>{formatDate(review.created_at)}</time>
                        </div>
                        <StarRating value={review.rating} readOnly />
                      </div>
                      <p>{review.comment}</p>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>, reviewMountNode)}

      <footer className="simple-footer">
        <span>© {new Date().getFullYear()} PT. Sorong Energi Tbk.</span>
        <a href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Kembali ke atas ↑</a>
      </footer>
    </>
  );
}