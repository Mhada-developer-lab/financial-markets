import { useCallback, useEffect, useMemo, useState } from "react";
import CEOContentManager from "./CEOContentManager";
import { apiRequest } from "../services/api";

const sections = [
  ["hero", "Hero Section"],
  ["banners", "Banners & Images"],
  ["videos", "Videos & Links"],
  ["market", "Market Information"],
  ["courses-signals", "Courses & Signals"],
  ["testimonials-team", "Testimonials & Team"],
  ["announcements", "Announcements"],
  ["footer", "Footer & Contacts"],
];

const fields = {
  hero: [
    { name: "heading", label: "Heading", required: true },
    { name: "accent", label: "Highlighted heading" },
    { name: "description", label: "Description", multiline: true, required: true },
    { name: "buttonText", label: "Button text", required: true },
    { name: "buttonLink", label: "Button link", required: true },
    { name: "imageUrl", label: "Background image URL", type: "url" },
  ],
  banners: [
    { name: "title", label: "Banner title", required: true },
    { name: "description", label: "Description", multiline: true },
    { name: "imageUrl", label: "Image URL", type: "url" },
    { name: "link", label: "Banner link" },
  ],
  videos: [
    { name: "title", label: "Video title", required: true },
    { name: "description", label: "Description", multiline: true },
    { name: "videoUrl", label: "YouTube / video URL", type: "url" },
    { name: "buttonText", label: "Link text" },
    { name: "buttonLink", label: "External link" },
  ],
  market: [
    { name: "title", label: "Market information heading", required: true },
    { name: "description", label: "Market information", multiline: true, required: true },
  ],
  announcements: [
    { name: "title", label: "Announcement heading", required: true },
    { name: "description", label: "Announcement", multiline: true, required: true },
    { name: "buttonText", label: "Link text" },
    { name: "buttonLink", label: "Link" },
  ],
  footer: [
    { name: "contactTitle", label: "Contact heading" },
    { name: "contactDescription", label: "Contact description", multiline: true },
    { name: "email", label: "Contact email", type: "email" },
    { name: "phone", label: "Phone number" },
    { name: "whatsappUrl", label: "WhatsApp URL", type: "url" },
    { name: "telegramUrl", label: "Telegram URL", type: "url" },
    { name: "instagramUrl", label: "Instagram URL", type: "url" },
    { name: "tiktokUrl", label: "TikTok URL", type: "url" },
  ],
};

const singletonKeys = {
  hero: "homepageHero",
  market: "marketInfo",
  footer: "footerContacts",
};

const singletonTitles = {
  hero: "Homepage Hero",
  market: "Market Information",
  footer: "Footer Contacts",
};

const embeddedOptions = {
  "courses-signals": [["course", "Courses"], ["signal", "Signals"], ["book", "Books"], ["liveClass", "Live Classes"]],
  "testimonials-team": [["testimonial", "Testimonials"], ["teamMember", "Team"]],
};

function blankEntry(section) {
  return {
    type: "siteContent",
    section,
    sectionTitle: sections.find(([slug]) => slug === section)?.[1] || section,
    key: singletonKeys[section] || `${section}-${crypto.randomUUID()}`,
    title: singletonTitles[section] || "",
    status: "draft",
    heading: "",
    accent: "",
    description: "",
    buttonText: "",
    buttonLink: "",
    imageUrl: "",
    imagePath: "",
    videoUrl: "",
    videoPath: "",
    email: "",
    phone: "",
    whatsappUrl: "",
    telegramUrl: "",
    instagramUrl: "",
    tiktokUrl: "",
  };
}

function hydrateHero(entries) {
  const hero = entries.find((entry) => entry.key === singletonKeys.hero);
  const legacyValue = (key) => entries.find((entry) => entry.key === key)?.value || "";
  return {
    ...blankEntry("hero"),
    ...hero,
    heading: hero?.heading || legacyValue("heroTitle"),
    accent: hero?.accent || legacyValue("heroAccent"),
    description: hero?.description || legacyValue("heroDescription"),
    imageUrl: hero?.imageUrl || entries.find((entry) => entry.key === "heroImage")?.imageUrl || "",
    buttonText: hero?.buttonText || "Jisajili Bure",
    buttonLink: hero?.buttonLink || "/register",
  };
}

function messageFromError(error, fallback) {
  return error instanceof Error ? error.message : fallback;
}

export default function HomepageEditor() {
  const [activeSection, setActiveSection] = useState("hero");
  const [embeddedType, setEmbeddedType] = useState("course");
  const [entries, setEntries] = useState([]);
  const [form, setForm] = useState(() => blankEntry("hero"));
  const [editingId, setEditingId] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [videoFile, setVideoFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const fetchEntries = useCallback(() => apiRequest("/content?type=siteContent&status=all"), []);

  useEffect(() => {
    let active = true;
    fetchEntries()
      .then((result) => {
        if (active) {
          setEntries(result.items);
          setForm(hydrateHero(result.items));
          setEditingId(result.items.find((entry) => entry.key === singletonKeys.hero)?.id || "");
        }
      })
      .catch((loadError) => {
        if (active) setError(messageFromError(loadError, "Unable to load homepage content."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [fetchEntries]);

  const sectionEntries = useMemo(
    () => entries.filter((entry) => entry.section === activeSection),
    [activeSection, entries],
  );
  const isCollection = ["banners", "videos", "announcements"].includes(activeSection);

  const selectSection = (section) => {
    setActiveSection(section);
    setError("");
    setNotice("");
    setImageFile(null);
    setVideoFile(null);
    const key = singletonKeys[section];
    if (key) {
      const existing = entries.find((entry) => entry.key === key);
      const nextForm = section === "hero"
        ? hydrateHero(entries)
        : { ...blankEntry(section), ...existing };
      setForm(nextForm);
      setEditingId(existing?.id || "");
    } else if (["banners", "videos", "announcements"].includes(section)) {
      setForm(blankEntry(section));
      setEditingId("");
    }
    if (embeddedOptions[section]) setEmbeddedType(embeddedOptions[section][0][0]);
  };

  const startNewEntry = () => {
    setForm(blankEntry(activeSection));
    setEditingId("");
    setImageFile(null);
    setVideoFile(null);
    setError("");
    setNotice("");
  };

  const editEntry = (entry) => {
    setForm({ ...blankEntry(activeSection), ...entry });
    setEditingId(entry.id);
    setImageFile(null);
    setVideoFile(null);
    setError("");
    setNotice("");
  };

  const saveEntry = async (event, status) => {
    event.preventDefault();
    setError("");
    setNotice("");
    if (status === "published") {
      const requiredBySection = {
        hero: ["heading", "description", "buttonText", "buttonLink"],
        banners: ["title"],
        videos: ["title"],
        market: ["title", "description"],
        announcements: ["title", "description"],
        footer: [],
      };
      const missing = (requiredBySection[activeSection] || [])
        .filter((name) => !String(form[name] || "").trim());
      if (activeSection === "banners" && !form.imageUrl && !imageFile) missing.push("image");
      if (activeSection === "videos" && !form.videoUrl && !videoFile) missing.push("video URL or upload");
      if (activeSection === "footer" && !form.email && !form.phone && !form.whatsappUrl) missing.push("at least one contact method");
      if (missing.length) {
        setError(`Complete these fields before publishing: ${missing.join(", ")}.`);
        return;
      }
    }
    if (imageFile && (!["image/jpeg", "image/png", "image/webp"].includes(imageFile.type) || imageFile.size > 10 * 1024 * 1024)) {
      setError("Choose a JPG, PNG, or WebP image smaller than 10 MB.");
      return;
    }
    if (videoFile && (!["video/mp4", "video/webm"].includes(videoFile.type) || videoFile.size > 100 * 1024 * 1024)) {
      setError("Choose an MP4 or WebM video smaller than 100 MB.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        type: "siteContent",
        section: activeSection,
        sectionTitle: sections.find(([slug]) => slug === activeSection)?.[1],
        status,
        key: form.key || `${activeSection}-${crypto.randomUUID()}`,
        title: form.title || singletonTitles[activeSection] || sections.find(([slug]) => slug === activeSection)?.[1],
      };
      delete payload.id;
      delete payload.ownerUid;
      delete payload.createdAt;
      delete payload.updatedAt;
      const body = imageFile || videoFile ? new FormData() : payload;
      if (body instanceof FormData) {
        Object.entries(payload).forEach(([name, value]) => {
          if (value !== undefined && value !== null) body.append(name, String(value));
        });
        if (imageFile) body.append("image", imageFile);
        if (videoFile) body.append("media", videoFile);
      }
      const existingId = editingId || entries.find((entry) => entry.key === payload.key)?.id;
      const result = await apiRequest(
        existingId ? `/content/${encodeURIComponent(existingId)}?type=siteContent` : "/content",
        { method: existingId ? "PUT" : "POST", body },
      );
      const saved = result.item;
      setEntries((current) => current.some((entry) => entry.id === saved.id)
        ? current.map((entry) => entry.id === saved.id ? saved : entry)
        : [saved, ...current]);
      setForm(saved);
      setEditingId(saved.id);
      setImageFile(null);
      setVideoFile(null);
      setNotice(status === "published" ? "Homepage changes published." : "Draft saved. It is not visible to website visitors yet.");
    } catch (saveError) {
      setError(messageFromError(saveError, "Unable to save homepage content."));
    } finally {
      setSaving(false);
    }
  };

  const deleteEntry = async (entry) => {
    if (!window.confirm(`Delete "${entry.title || entry.key}" from the homepage?`)) return;
    setError("");
    setNotice("");
    try {
      await apiRequest(`/content/${encodeURIComponent(entry.id)}?type=siteContent`, { method: "DELETE" });
      setEntries((current) => current.filter((item) => item.id !== entry.id));
      if (editingId === entry.id) startNewEntry();
      setNotice("Homepage item deleted.");
    } catch (deleteError) {
      setError(messageFromError(deleteError, "Unable to delete homepage content."));
    }
  };

  const removeCurrentImage = () => {
    setForm((current) => ({ ...current, imageUrl: "", imagePath: "", imageMimeType: "", imageSize: 0 }));
    setImageFile(null);
  };

  if (loading) return <p className="dashboard-data-note">Loading homepage editor…</p>;

  if (embeddedOptions[activeSection]) {
    const options = embeddedOptions[activeSection];
    return (
      <div className="homepage-editor">
        <section className="dashboard-panel homepage-editor-panel">
          <div className="role-panel-heading"><div><h2>Website Management / Homepage Editor</h2><p>Edit the content that appears on the public homepage.</p></div></div>
          <nav className="homepage-section-tabs" aria-label="Homepage sections">
            {sections.map(([slug, label]) => <button type="button" className={slug === activeSection ? "active" : ""} key={slug} onClick={() => selectSection(slug)}>{label}</button>)}
          </nav>
          <div className="homepage-section-tabs homepage-subtabs">
            {options.map(([type, label]) => <button type="button" className={type === embeddedType ? "active" : ""} key={type} onClick={() => setEmbeddedType(type)}>{label}</button>)}
          </div>
        </section>
        <CEOContentManager key={`${activeSection}-${embeddedType}`} initialFilter={embeddedType} />
      </div>
    );
  }

  const activeSectionTitle = sections.find(([slug]) => slug === activeSection)?.[1] || "Homepage Editor";
  const activeFields = fields[activeSection] || [];

  return (
    <div className="homepage-editor">
      <section className="dashboard-panel homepage-editor-panel">
        <div className="role-panel-heading"><div><h2>Website Management / Homepage Editor</h2><p>Changes appear publicly after you publish them—no code edits or redeploy needed.</p></div></div>
        <nav className="homepage-section-tabs" aria-label="Homepage sections">
          {sections.map(([slug, label]) => <button type="button" className={slug === activeSection ? "active" : ""} key={slug} onClick={() => selectSection(slug)}>{label}</button>)}
        </nav>
      </section>

      {isCollection && (
        <section className="dashboard-panel">
          <div className="role-panel-heading"><div><h2>{activeSectionTitle}</h2><p>{sectionEntries.length} homepage item{sectionEntries.length === 1 ? "" : "s"}</p></div><button type="button" onClick={startNewEntry}>Add new</button></div>
          <div className="homepage-entry-list">
            {sectionEntries.map((entry) => (
              <article className="homepage-entry" key={entry.id}>
                {entry.imageUrl && <img src={entry.imageUrl} alt="" />}
                <div><h3>{entry.title || "Untitled"}</h3><p>{entry.description || entry.videoUrl || entry.link || "No description"}</p><small>{entry.status}</small></div>
                <button type="button" className="role-action-button" onClick={() => editEntry(entry)}>Edit</button>
                <button type="button" className="cms-delete-button" onClick={() => deleteEntry(entry)}>Delete</button>
              </article>
            ))}
            {sectionEntries.length === 0 && <p className="dashboard-data-note">No {activeSectionTitle.toLowerCase()} have been added.</p>}
          </div>
        </section>
      )}

      {!["courses-signals", "testimonials-team"].includes(activeSection) && (
        <div className="homepage-editor-content">
          {isCollection && (
            <section className="dashboard-panel homepage-editor-list-panel">
              <div className="role-panel-heading"><div><h2>{editingId ? "Edit item" : `Add ${activeSectionTitle.toLowerCase()}`}</h2><p>Save a draft or publish changes directly to the website.</p></div></div>
            </section>
          )}
          <section className="dashboard-panel homepage-editor-panel">
            {!isCollection && <div className="role-panel-heading"><div><h2>Edit {activeSectionTitle}</h2><p>Save a draft or publish changes directly to the website.</p></div></div>}
            <form className="homepage-editor-form" onSubmit={(event) => saveEntry(event, "draft")}>
              {activeFields.map((field) => (
                <label key={field.name} className={field.multiline ? "homepage-field-wide" : ""}>
                  {field.label}
                  {field.multiline
                    ? <textarea rows="4" value={form[field.name] || ""} onChange={(event) => setForm({ ...form, [field.name]: event.target.value })} />
                    : <input type={field.type || "text"} value={form[field.name] || ""} onChange={(event) => setForm({
                      ...form,
                      [field.name]: event.target.value,
                      ...(field.name === "imageUrl" ? { imagePath: "", imageMimeType: "", imageSize: 0 } : {}),
                      ...(field.name === "videoUrl" ? { videoPath: "", videoMimeType: "", videoSize: 0 } : {}),
                    })} />}
                </label>
              ))}
              {["hero", "banners"].includes(activeSection) && (
                <label>
                  Upload image (JPG, PNG, WebP)
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setImageFile(event.target.files?.[0] || null)} />
                  {form.imageUrl && !imageFile && <small className="cms-file-note">An image is set. Upload another image to replace it.</small>}
                </label>
              )}
              {activeSection === "videos" && (
                <label>
                  Upload intro video (MP4 or WebM)
                  <input type="file" accept="video/mp4,video/webm" onChange={(event) => setVideoFile(event.target.files?.[0] || null)} />
                </label>
              )}
              {activeSection === "hero" && form.imageUrl && <img className="homepage-image-preview" src={form.imageUrl} alt="Current homepage background" />}
              {activeSection === "banners" && form.imageUrl && <img className="homepage-image-preview" src={form.imageUrl} alt="Current banner" />}
              {activeSection === "videos" && form.videoPath && !videoFile && <small className="cms-file-note">An uploaded video is attached. Upload another to replace it.</small>}
              <div className="homepage-editor-actions">
                <button className="role-action-button" type="submit" disabled={saving}>{saving ? "Saving…" : "Save Draft"}</button>
                <button className="homepage-publish-button" type="button" disabled={saving} onClick={(event) => saveEntry(event, "published")}>{saving ? "Saving…" : "Publish Changes"}</button>
                {imageFile && <button className="cms-cancel-button" type="button" onClick={() => setImageFile(null)}>Clear selected image</button>}
                {!imageFile && form.imageUrl && <button className="cms-cancel-button" type="button" onClick={removeCurrentImage}>Remove current image</button>}
                {editingId && isCollection && <button className="cms-delete-button" type="button" onClick={() => deleteEntry(form)}>Delete item</button>}
              </div>
            </form>
            {error && <p className="auth-error" role="alert">{error}</p>}
            {notice && <p className="auth-success" role="status">{notice}</p>}
          </section>
          {activeSection === "market" && <p className="homepage-editor-help">The homepage market ticker reads from published signals. This section controls the market information heading and explanatory text.</p>}
        </div>
      )}
    </div>
  );
}
