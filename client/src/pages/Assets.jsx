import { useEffect, useState } from "react";

import Sidebar from "../components/Sidebar";
import AssetForm from "../components/AssetForm";
import AssetTable from "../components/AssetTable";
import AssetAnalytics from "../components/AssetAnalytics";

import {
  getAssets,
  createAsset,
  updateAsset,
  deleteAsset,
} from "../services/assetService";

function Assets() {

  const [assets, setAssets] = useState([]);

  const [loading, setLoading] = useState(true);

  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    asset_name: "",
    asset_type: "",
    owner: "",
    department: "",
    criticality: "Medium",
    ip_address: "",
    operating_system: "",
    status: "Active",
  });

  async function loadAssets() {

    try {

      const data = await getAssets();

      setAssets(data);

    } catch (err) {

      console.error(err);

      alert("Failed to load assets.");

    } finally {

      setLoading(false);

    }

  }

  useEffect(() => {

    loadAssets();

  }, []);

  async function handleSubmit(e) {

    e.preventDefault();

    try {

      if (editingId) {

        await updateAsset(editingId, form);

      } else {

        await createAsset(form);

      }

      setEditingId(null);

      setForm({
        asset_name: "",
        asset_type: "",
        owner: "",
        department: "",
        criticality: "Medium",
        ip_address: "",
        operating_system: "",
        status: "Active",
      });

      loadAssets();

    } catch (err) {

      console.error(err);

      alert("Unable to save asset.");

    }

  }

  function handleEdit(asset) {

    setEditingId(asset.id);

    setForm(asset);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });

  }

  async function handleDelete(id) {

    if (!window.confirm("Delete this asset?")) {

      return;

    }

    try {

      await deleteAsset(id);

      loadAssets();

    } catch (err) {

      console.error(err);

      alert("Delete failed.");

    }

  }

  if (loading) {

    return (

      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white text-3xl">

        Loading Assets...

      </div>

    );

  }

  return (

    <div className="flex min-h-screen bg-slate-950 text-white">

      <Sidebar />

      <div className="flex-1 p-8">

        <h1 className="text-4xl font-bold text-cyan-400">
          Asset Management
        </h1>

        <p className="text-slate-400 mt-2">
          Manage enterprise assets and inventory.
        </p>

        <AssetAnalytics assets={assets} />

        <div className="mt-8">

          <AssetForm
            form={form}
            setForm={setForm}
            editingId={editingId}
            handleSubmit={handleSubmit}
          />

        </div>

        <AssetTable
          assets={assets}
          handleEdit={handleEdit}
          handleDelete={handleDelete}
        />

      </div>

    </div>

  );

}

export default Assets;