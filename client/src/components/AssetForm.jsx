function AssetForm({
  form,
  setForm,
  editingId,
  handleSubmit,
}) {
  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl p-6">

      <h2 className="text-2xl font-semibold mb-6">
        {editingId ? "Update Asset" : "Add Asset"}
      </h2>

      <form
        onSubmit={handleSubmit}
        className="grid md:grid-cols-2 gap-5"
      >

        <input
          className="bg-slate-800 p-3 rounded-lg"
          placeholder="Asset Name"
          value={form.asset_name}
          onChange={(e)=>
            setForm({
              ...form,
              asset_name:e.target.value
            })
          }
          required
        />

        <input
          className="bg-slate-800 p-3 rounded-lg"
          placeholder="Asset Type"
          value={form.asset_type}
          onChange={(e)=>
            setForm({
              ...form,
              asset_type:e.target.value
            })
          }
          required
        />

        <input
          className="bg-slate-800 p-3 rounded-lg"
          placeholder="Owner"
          value={form.owner}
          onChange={(e)=>
            setForm({
              ...form,
              owner:e.target.value
            })
          }
          required
        />

        <input
          className="bg-slate-800 p-3 rounded-lg"
          placeholder="Department"
          value={form.department}
          onChange={(e)=>
            setForm({
              ...form,
              department:e.target.value
            })
          }
          required
        />

        <select
          className="bg-slate-800 p-3 rounded-lg"
          value={form.criticality}
          onChange={(e)=>
            setForm({
              ...form,
              criticality:e.target.value
            })
          }
        >
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
          <option>Critical</option>
        </select>

        <input
          className="bg-slate-800 p-3 rounded-lg"
          placeholder="IP Address"
          value={form.ip_address}
          onChange={(e)=>
            setForm({
              ...form,
              ip_address:e.target.value
            })
          }
          required
        />

        <input
          className="bg-slate-800 p-3 rounded-lg"
          placeholder="Operating System"
          value={form.operating_system}
          onChange={(e)=>
            setForm({
              ...form,
              operating_system:e.target.value
            })
          }
          required
        />

        <select
          className="bg-slate-800 p-3 rounded-lg"
          value={form.status}
          onChange={(e)=>
            setForm({
              ...form,
              status:e.target.value
            })
          }
        >
          <option>Active</option>
          <option>Maintenance</option>
          <option>Retired</option>
        </select>

        <button
          className="bg-cyan-500 hover:bg-cyan-600 py-3 rounded-lg font-semibold md:col-span-2"
        >
          {editingId
            ? "Update Asset"
            : "Add Asset"}
        </button>

      </form>

    </div>
  );
}

export default AssetForm;