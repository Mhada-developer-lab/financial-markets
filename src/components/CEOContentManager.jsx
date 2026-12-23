import { useCallback, useEffect, useMemo, useState } from "react";
import { apiRequest } from "../services/api";

const categories = [
  { value: "course", label: "Kozi" },
  { value: "signal", label: "Signal" },
  { value: "book", label: "Kitabu" },
  { value: "liveClass", label: "Live class" },
  { value: "siteContent", label: "Maandishi ya website" },
  { value: "testimonial", label: "Ushuhuda" },
  { value: "teamMember", label: "Taarifa za timu" },
];

const siteFields = [
  ["heroTitle", "Kichwa kikuu"],
  ["heroAccent", "Kichwa kilichoangaziwa"],
  ["heroDescription", "Maelezo ya mwanzo"],
  ["heroImage", "Picha ya mwanzo"],
  ["whyTitle", "Kichwa cha elimu"],
  ["signalsTitle", "Kichwa cha signals"],
  ["booksTitle", "Kichwa cha vitabu"],
  ["testimonialsTitle", "Kichwa cha ushuhuda"],
  ["liveTitle", "Kichwa cha live classes"],
  ["liveDescription", "Maelezo ya live classes"],
  ["teamTitle", "Kichwa cha timu"],
  ["contactTitle", "Kichwa cha mawasiliano"],
  ["contactDescription", "Maelezo ya mawasiliano"],
];

const fieldSets = {
  course: [
    { name: "category", label: "Eneo la kozi" },
    { name: "description", label: "Maelezo", multiline: true },
    { name: "price", label: "Bei" },
    { name: "videoUrl", label: "Kiungo cha video (hiari)", type: "url" },
  ],
  signal: [
    { name: "category", label: "Aina ya soko", type: "select", options: ["Forex", "Stock"] },
    { name: "market", label: "Soko / pair" },
    { name: "direction", label: "Mwelekeo", type: "select", options: ["BUY", "SELL", "NEUTRAL"] },
    { name: "entry", label: "Entry" },
    { name: "stopLoss", label: "Stop loss" },
    { name: "takeProfit", label: "Take profit" },
    { name: "analysis", label: "Uchambuzi", multiline: true },
  ],
  book: [
    { name: "description", label: "Maelezo", multiline: true },
    { name: "price", label: "Bei (au andika Bure)" },
  ],
  liveClass: [
    { name: "description", label: "Maelezo", multiline: true },
    { name: "date", label: "Tarehe", type: "date" },
    { name: "time", label: "Muda (timezone jumuisha)" },
    { name: "liveUrl", label: "Kiungo cha kujiunga", type: "url" },
  ],
  siteContent: [
    { name: "key", label: "Sehemu ya website", type: "siteField" },
    { name: "value", label: "Maandishi / thamani", multiline: true },
  ],
  testimonial: [
    { name: "role", label: "Jina la kozi / nafasi" },
    { name: "text", label: "Ushuhuda", multiline: true },
    { name: "videoUrl", label: "Kiungo cha video (hiari)", type: "url" },
  ],
  teamMember: [
    { name: "role", label: "Wadhifa / jukumu" },
    { name: "description", label: "Wasifu mfupi", multiline: true },
    { name: "instagramUrl", label: "Instagram (hiari)", type: "url" },
    { name: "whatsappUrl", label: "WhatsApp (hiari)", type: "url" },
  ],
};

const publishRequirements = {
  course: [["description", "Maelezo ya kozi"], ["price", "Bei"]],
  signal: [["market", "Soko / pair"], ["entry", "Entry"], ["stopLoss", "Stop loss"], ["takeProfit", "Take profit"], ["analysis", "Uchambuzi"]],
  book: [["description", "Maelezo"], ["pdfUrl", "Faili la PDF"]],
  liveClass: [["date", "Tarehe"], ["time", "Muda"], ["liveUrl", "Kiungo cha kujiunga"]],
  testimonial: [["role", "Jina la kozi / nafasi"], ["text", "Ushuhuda"]],
  teamMember: [["role", "Wadhifa / jukumu"], ["description", "Wasifu mfupi"]],
};

const emptyForm = () => ({
  type: "course",
  status: "draft",
  title: "",
  name: "",
  category: "",
  description: "",
  price: "",
  videoUrl: "",
  market: "",
  direction: "BUY",
  entry: "",
  stopLoss: "",
  takeProfit: "",
  analysis: "",
  date: "",
  time: "",
  liveUrl: "",
  key: siteFields[0][0],
  value: "",
  role: "",
  text: "",
  instagramUrl: "",
  whatsappUrl: "",
  imageUrl: "",
  imagePath: "",
  videoPath: "",
  pdfUrl: "",
  pdfPath: "",
});

function messageFromError(error, fallback) {
  return error instanceof Error ? error.message : fallback;
}

export default function CEOContentManager({ initialFilter = "all" }) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [filter, setFilter] = useState(initialFilter);
  const [editingId, setEditingId] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);
  const [mediaFile, setMediaFile] = useState(null);

  const fetchRecords = useCallback(() => apiRequest("/content?status=all"), []);

  const loadRecords = useCallback(async () => {
    try {
      const result = await fetchRecords();
      setError("");
      setRecords(result.items);
    } catch (loadError) {
      setError(messageFromError(loadError, "Imeshindikana kupakia maudhui."));
    } finally {
      setLoading(false);
    }
  }, [fetchRecords]);

  useEffect(() => {
    let active = true;
    fetchRecords()
      .then((result) => {
        if (active) {
          setError("");
          setRecords(result.items);
        }
      })
      .catch((loadError) => {
        if (active) setError(messageFromError(loadError, "Imeshindikana kupakia maudhui."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [fetchRecords]);

  const visibleRecords = useMemo(
    () => records.filter((record) => filter === "all" || record.type === filter),
    [filter, records],
  );

  const updateForm = (name, value) => {
    setForm((current) => ({ ...current, [name]: value }));
  };

  const resetForm = () => {
    setEditingId("");
    setForm(emptyForm());
    setImageFile(null);
    setMediaFile(null);
  };

  const startEditing = (record) => {
    setEditingId(record.id);
    setForm({ ...emptyForm(), ...record });
    setImageFile(null);
    setMediaFile(null);
    setError("");
    setNotice("");
  };

  const saveContent = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    const title = form.type === "teamMember" || form.type === "testimonial"
      ? form.name
      : form.type === "siteContent"
        ? siteFields.find(([key]) => key === form.key)?.[1]
        : form.title;
    if (!title?.trim()) {
      setError("Jaza kichwa au jina kabla ya kuhifadhi.");
      return;
    }
    if (form.type === "siteContent" && (!form.key || (
      form.key === "heroImage"
        ? !form.value.trim() && !imageFile && !form.imageUrl
        : !form.value.trim()
    ))) {
      setError("Chagua sehemu ya website na ujaze maandishi au picha yake.");
      return;
    }
    if (form.type === "siteContent" && records.some((record) => record.type === "siteContent" && record.key === form.key && record.id !== editingId)) {
      setError("Sehemu hii tayari ipo. Tafuta kwenye orodha na uihariri badala ya kuongeza nakala.");
      return;
    }
    if (form.status === "published") {
      const missingFields = (publishRequirements[form.type] || [])
        .filter(([name]) => !(name === "pdfUrl" && mediaFile) && !String(form[name] || "").trim())
        .map(([, label]) => label);
      if (form.type === "siteContent" && form.key === "heroImage" && !form.imageUrl && !imageFile) missingFields.push("Picha ya mwanzo");
      if (form.type === "siteContent" && form.key !== "heroImage" && !form.value.trim()) missingFields.push("Maandishi");
      if (missingFields.length) {
        setError(`Kabla ya kuchapisha, jaza: ${missingFields.join(", ")}.`);
        return;
      }
    }
    const filesToCheck = [
      imageFile && { file: imageFile, valid: imageFile.type.startsWith("image/") && imageFile.size < 10 * 1024 * 1024, label: "Picha" },
      mediaFile && (form.type === "book"
        ? { file: mediaFile, valid: mediaFile.type === "application/pdf" && mediaFile.size < 25 * 1024 * 1024, label: "PDF" }
        : { file: mediaFile, valid: ["video/mp4", "video/webm"].includes(mediaFile.type) && mediaFile.size < 100 * 1024 * 1024, label: "Video" }),
    ].filter(Boolean);
    const invalidFile = filesToCheck.find((item) => !item.valid);
    if (invalidFile) {
      setError(`${invalidFile.label} ina aina isiyoruhusiwa au imezidi ukubwa unaoruhusiwa.`);
      return;
    }

    setSaving(true);
    try {
      let payload = {
        ...form,
        title: title.trim(),
      };
      delete payload.id;
      delete payload.ownerUid;
      delete payload.createdAt;
      delete payload.updatedAt;
      const body = imageFile || mediaFile ? new FormData() : payload;
      if (body instanceof FormData) {
        Object.entries(payload).forEach(([key, value]) => {
          if (value !== undefined && value !== null) body.append(key, String(value));
        });
        if (imageFile) body.append("image", imageFile);
        if (mediaFile) body.append("media", mediaFile);
      }
      if (editingId) {
        const result = await apiRequest(`/content/${encodeURIComponent(editingId)}?type=${encodeURIComponent(form.type)}`, {
          method: "PUT",
          body,
        });
        setRecords((current) => current.map((record) => record.id === editingId ? result.item : record));
        setNotice("Mabadiliko yamehifadhiwa.");
      } else {
        const result = await apiRequest("/content", {
          method: "POST",
          body,
        });
        setRecords((current) => [result.item, ...current]);
        setNotice("Maudhui yameongezwa.");
      }
      resetForm();
    } catch (saveError) {
      setError(messageFromError(saveError, "Imeshindikana kuhifadhi maudhui."));
    } finally {
      setSaving(false);
    }
  };

  const changeStatus = async (record) => {
    const status = record.status === "published" ? "draft" : "published";
    setError("");
    setNotice("");
    try {
      const result = await apiRequest(`/content/${encodeURIComponent(record.id)}?type=${encodeURIComponent(record.type)}`, {
        method: "PUT",
        body: { ...record, status },
      });
      setRecords((current) => current.map((item) => item.id === record.id ? result.item : item));
      setNotice(status === "published" ? "Maudhui yamechapishwa kwenye website." : "Maudhui yamewekwa kwenye rasimu.");
    } catch (statusError) {
      setError(messageFromError(statusError, "Imeshindikana kubadilisha hali ya uchapishaji."));
    }
  };

  const removeRecord = async (record) => {
    if (!window.confirm(`Una uhakika unataka kufuta "${record.title || record.name}"?`)) return;
    setError("");
    setNotice("");
    try {
      await apiRequest(`/content/${encodeURIComponent(record.id)}?type=${encodeURIComponent(record.type)}`, { method: "DELETE" });
      setRecords((current) => current.filter((item) => item.id !== record.id));
      if (editingId === record.id) resetForm();
      setNotice("Maudhui yamefutwa.");
    } catch (deleteError) {
      setError(messageFromError(deleteError, "Imeshindikana kufuta maudhui."));
    }
  };

  const fields = fieldSets[form.type] || [];
  const hasImageUpload = ["course", "book", "siteContent", "testimonial", "teamMember"].includes(form.type);
  const hasMediaUpload = ["course", "book"].includes(form.type);
  const filteredCategory = filter === "all" ? "maudhui yote" : categories.find((item) => item.value === filter)?.label.toLowerCase();

  return (
    <div className="cms-manager">
      <section className="dashboard-panel cms-editor-panel">
        <div className="role-panel-heading">
          <div>
            <h2>{editingId ? "Hariri maudhui" : "Ongeza maudhui"}</h2>
            <p>Rasimu hazionekani kwa wageni. Chapisha ili kuonyesha kwenye website.</p>
          </div>
        </div>
        <form className="cms-form" onSubmit={saveContent}>
          <label>
            Aina ya maudhui
            <select value={form.type} onChange={(event) => {
              const type = event.target.value;
              setForm({ ...emptyForm(), type });
              setEditingId("");
              setImageFile(null);
              setMediaFile(null);
            }}>
              {categories.map((category) => <option value={category.value} key={category.value}>{category.label}</option>)}
            </select>
          </label>
          {form.type !== "siteContent" && (
            <label>
              {["teamMember", "testimonial"].includes(form.type) ? "Jina" : "Kichwa"}
              <input
                required
                value={["teamMember", "testimonial"].includes(form.type) ? form.name : form.title}
                onChange={(event) => updateForm(["teamMember", "testimonial"].includes(form.type) ? "name" : "title", event.target.value)}
                maxLength={140}
              />
            </label>
          )}
          {fields.map((field) => (
            <label className={field.multiline ? "cms-field-wide" : ""} key={field.name}>
              {field.label}
              {field.type === "select" ? (
                <select value={form[field.name]} onChange={(event) => updateForm(field.name, event.target.value)}>
                  {field.options.map((option) => <option key={option} value={option}>{option}</option>)}
                </select>
              ) : field.type === "siteField" ? (
                <select value={form.key} onChange={(event) => updateForm("key", event.target.value)}>
                  {siteFields.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                </select>
              ) : field.multiline ? (
                <textarea required={form.type === "siteContent" && field.name === "value" && form.key !== "heroImage"} rows="4" value={form[field.name]} onChange={(event) => updateForm(field.name, event.target.value)} />
              ) : (
                <input type={field.type || "text"} value={form[field.name]} onChange={(event) => updateForm(field.name, event.target.value)} />
              )}
            </label>
          ))}
          {hasImageUpload && (
            <label>
              {form.type === "siteContent" ? "Picha ya website (hiari)" : "Picha / cover (hiari)"}
              <input type="file" accept="image/*" onChange={(event) => setImageFile(event.target.files?.[0] || null)} />
              {form.imageUrl && !imageFile && <small className="cms-file-note">Picha ya sasa imehifadhiwa. Chagua nyingine ili kuibadilisha.</small>}
            </label>
          )}
          {hasMediaUpload && (
            <label>
              {form.type === "book" ? "Faili la kitabu (PDF)" : "Video ya kozi (hiari)"}
              <input
                type="file"
                accept={form.type === "book" ? "application/pdf,.pdf" : "video/mp4,video/webm"}
                onChange={(event) => setMediaFile(event.target.files?.[0] || null)}
              />
              {(form.pdfUrl || form.videoPath) && !mediaFile && <small className="cms-file-note">Faili la sasa limehifadhiwa. Chagua jingine kulibadilisha.</small>}
            </label>
          )}
          {form.type === "siteContent" && form.imageUrl && <img className="cms-image-preview" src={form.imageUrl} alt="Picha ya website iliyopo" />}
          <label>
            Hali ya maudhui
            <select value={form.status} onChange={(event) => updateForm("status", event.target.value)}>
              <option value="draft">Rasimu</option>
              <option value="published">Chapisha sasa</option>
            </select>
          </label>
          <div className="cms-form-actions">
            <button className="role-action-button" type="submit" disabled={saving}>{saving ? "Inahifadhi…" : editingId ? "Hifadhi mabadiliko" : "Hifadhi maudhui"}</button>
            {editingId && <button className="cms-cancel-button" type="button" onClick={resetForm}>Ghairi</button>}
          </div>
        </form>
        {error && <p className="auth-error" role="alert">{error}</p>}
        {notice && <p className="auth-success" role="status">{notice}</p>}
      </section>

      <section className="dashboard-panel cms-list-panel">
        <div className="role-panel-heading cms-list-heading">
          <div><h2>Maudhui ya website</h2><p>Simamia, hariri, chapisha au rudisha maudhui kwenye rasimu.</p></div>
          <button type="button" onClick={() => { setError(""); setLoading(true); loadRecords(); }}>Refresh</button>
          <label>
            Chuja
            <select value={filter} onChange={(event) => setFilter(event.target.value)}>
              <option value="all">Aina zote</option>
              {categories.map((category) => <option value={category.value} key={category.value}>{category.label}</option>)}
            </select>
          </label>
        </div>
        {loading ? <p className="dashboard-data-note">Inapakia {filteredCategory}…</p> : (
          <div className="role-table-wrap">
            <table className="dashboard-table cms-table">
              <thead><tr><th>Jina</th><th>Aina</th><th>Hali</th><th>Vitendo</th></tr></thead>
              <tbody>
                {visibleRecords.map((record) => (
                  <tr key={record.id}>
                    <td>{record.title || record.name || record.value || "—"}</td>
                    <td>{categories.find((item) => item.value === record.type)?.label || record.type}</td>
                    <td><span className={record.status === "published" ? "cms-status cms-status-published" : "cms-status"}>{record.status === "published" ? "Imechapishwa" : "Rasimu"}</span></td>
                    <td>
                      <div className="cms-row-actions">
                        <button className="role-action-button" type="button" onClick={() => startEditing(record)}>Hariri</button>
                        <button className="role-action-button" type="button" onClick={() => changeStatus(record)}>{record.status === "published" ? "Rudisha rasimu" : "Chapisha"}</button>
                        <button className="cms-delete-button" type="button" onClick={() => removeRecord(record)}>Futa</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {visibleRecords.length === 0 && <p className="dashboard-data-note">Hakuna maudhui ya aina hii. Ongeza jipya kwa kutumia fomu iliyo juu.</p>}
          </div>
        )}
      </section>
    </div>
  );
}
