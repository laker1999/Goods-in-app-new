import React, { useCallback, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Camera, Upload, Trash2, RotateCcw, Save, FileSpreadsheet } from "lucide-react";

export default function GoodsInApp() {
  const [photo, setPhoto] = useState(null);
  const [photoUrl, setPhotoUrl] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [payload, setPayload] = useState(null);
  const [log, setLog] = useState([]);

  const [form, setForm] = useState({
    supplier: "",
    poNumber: "",
    itemType: "",
    condition: "New",
    boxQuantity: 0,
    palletQuantity: 0,
    location: "",
    expectedLeaving: "",
    notes: "",
  });

  const inputRef = useRef(null);

  const couriers = ["Royal Mail", "Amazon", "DPD", "FedEx", "DHL", "UPS", "Private Courier"];
  const locations = ["Unit 4", "Unit 5", "Unit 6", "Unit 7", "Unit 9"];
  const itemTypes = ["Electronics", "Hardware", "Perishables", "Textiles", "Other"];

  const onFile = useCallback((file) => {
    if (!file) return;
    setPhoto(file);
    const url = URL.createObjectURL(file);
    setPhotoUrl(url);
  }, []);

  const onDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files?.[0];
    if (file) onFile(file);
  };

  const removePhoto = () => {
    setPhoto(null);
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    setPhotoUrl(null);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: ["boxQuantity", "palletQuantity"].includes(name) ? Number(value) : value }));
  };

  const validate = useCallback(() => {
    const errors = [];
    if (!photo) errors.push("Please add a photo of the goods.");
    if (!form.supplier) errors.push("Select a courier.");
    if (!form.itemType) errors.push("Select an item type.");
    if (!form.location) errors.push("Select a location.");
    if ((form.boxQuantity <= 0) && (form.palletQuantity <= 0)) errors.push("Enter at least one quantity (boxes or pallets).");
    return errors;
  }, [photo, form]);

  const onSubmit = async (e) => {
    e.preventDefault();
    const errors = validate();
    if (errors.length) {
      alert(errors.join("\n"));
      return;
    }
    setSubmitting(true);
    try {
      const id = `GIN-${Date.now()}`;
      const base64 = photo ? await fileToBase64(photo) : null;
      const data = {
        id,
        receivedAt: new Date().toISOString(),
        ...form,
        photo: base64,
      };
      setPayload(data);
      setLog((prev) => [...prev, data]);
    } finally {
      setSubmitting(false);
    }
  };

  const resetAll = () => {
    removePhoto();
    setForm({
      supplier: "",
      poNumber: "",
      itemType: "",
      condition: "New",
      boxQuantity: 0,
      palletQuantity: 0,
      location: "",
      expectedLeaving: "",
      notes: "",
    });
    setPayload(null);
  };

  const exportToCSV = () => {
    if (log.length === 0) {
      alert("No entries to export yet.");
      return;
    }
    const header = Object.keys(log[0]).filter((k) => k !== "photo");
    const rows = log.map((entry) => header.map((h) => JSON.stringify(entry[h] ?? "")));
    const csvContent = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "goods_in_log.csv";
    link.click();
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <header className="mb-6">
          <h1 className="text-2xl font-semibold tracking-tight">Goods In</h1>
          <p className="text-sm text-gray-600">Capture a photo and complete the intake details.</p>
        </header>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Photo Uploader */}
          <section>
            <label
              onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
              onDrop={onDrop}
              className="group relative block w-full aspect-[4/3] rounded-2xl border-2 border-dashed border-gray-300 bg-white hover:border-gray-400 transition p-2 cursor-pointer"
            >
              <input
                ref={inputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onFile(file);
                }}
              />

              {!photoUrl ? (
                <div className="h-full w-full rounded-xl flex flex-col items-center justify-center gap-3">
                  <Camera className="h-10 w-10" />
                  <div className="text-center">
                    <p className="font-medium">Tap to take or upload a photo</p>
                    <p className="text-xs text-gray-500">Drag & drop supported</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    className="mt-2 inline-flex items-center gap-2 px-3 py-2 rounded-xl shadow-sm border bg-white hover:bg-gray-50"
                  >
                    <Upload className="h-4 w-4" /> Choose image
                  </button>
                </div>
              ) : (
                <div className="relative h-full w-full">
                  <img src={photoUrl} alt="Goods photo" className="h-full w-full object-cover rounded-xl" />
                  <div className="absolute top-2 right-2 flex gap-2">
                    <button
                      type="button"
                      onClick={() => inputRef.current?.click()}
                      className="px-2 py-1 rounded-lg border bg-white/90 backdrop-blur shadow"
                      title="Replace"
                    >
                      <Camera className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={removePhoto}
                      className="px-2 py-1 rounded-lg border bg-white/90 backdrop-blur shadow"
                      title="Remove"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </label>
            <p className="mt-2 text-xs text-gray-500">Tip: On mobile, your camera will open automatically.</p>
          </section>

          {/* Form */}
          <section>
            <form onSubmit={onSubmit} className="bg-white rounded-2xl shadow-sm border p-4 md:p-5 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium">Courier *</label>
                  <select name="supplier" value={form.supplier} onChange={handleChange} className="mt-1 w-full rounded-xl border px-3 py-2">
                    <option value="">— Select —</option>
                    {couriers.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium">PO / Ref</label>
                  <input name="poNumber" value={form.poNumber} onChange={handleChange} placeholder="PO-12345" className="mt-1 w-full rounded-xl border px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium">Item Type *</label>
                  <select name="itemType" value={form.itemType} onChange={handleChange} className="mt-1 w-full rounded-xl border px-3 py-2">
                    <option value="">— Select —</option>
                    {itemTypes.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium">Condition</label>
                  <select name="condition" value={form.condition} onChange={handleChange} className="mt-1 w-full rounded-xl border px-3 py-2">
                    <option>New</option>
                    <option>Damaged</option>
                    <option>Refurbished</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium">Boxes *</label>
                  <input type="number" min={0} name="boxQuantity" value={form.boxQuantity} onChange={handleChange} className="mt-1 w-full rounded-xl border px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium">Pallets *</label>
                  <input type="number" min={0} name="palletQuantity" value={form.palletQuantity} onChange={handleChange} className="mt-1 w-full rounded-xl border px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium">Location *</label>
                  <select name="location" value={form.location} onChange={handleChange} className="mt-1 w-full rounded-xl border px-3 py-2">
                    <option value="">— Select —</option>
                    {locations.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium">Expected Leaving Date</label>
                  <select name="expectedLeaving" value={form.expectedLeaving} onChange={handleChange} className="mt-1 w-full rounded-xl border px-3 py-2">
                    <option value="">— Select —</option>
                    <option value="N/A">N/A</option>
                  </select>
                  <input type="date" name="expectedLeaving" value={form.expectedLeaving} onChange={handleChange} className="mt-1 w-full rounded-xl border px-3 py-2" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium">Notes</label>
                  <textarea name="notes" value={form.notes} onChange={handleChange} rows={3} className="mt-1 w-full rounded-xl border px-3 py-2" placeholder="Packaging condition, discrepancies, etc." />
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-black text-white hover:opacity-90 disabled:opacity-50"
                >
                  <Save className="h-4 w-4" /> Save entry
                </button>
                <button type="button" onClick={resetAll} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border bg-white">
                  <RotateCcw className="h-4 w-4" /> Reset
                </button>
                <button type="button" onClick={exportToCSV} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border bg-white">
                  <FileSpreadsheet className="h-4 w-4" /> Export Log
                </button>
              </div>
            </form>
          </section>
        </div>

        {/* Payload preview */}
        {payload && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 bg-white border rounded-2xl p-4 overflow-x-auto"
          >
            <h2 className="text-lg font-semibold mb-2">Submitted Payload</h2>
            <pre className="text-xs whitespace-pre-wrap">{JSON.stringify(payload, null, 2)}</pre>
          </motion.div>
        )}

        <footer className="mt-8 text-xs text-gray-500">
          Fields marked * are required. This is a front-end prototype — wire it to your API when ready.
        </footer>
      </div>
    </div>
  );
}

async function fileToBase64(file) {
  const reader = new FileReader();
  return new Promise((resolve, reject) => {
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
