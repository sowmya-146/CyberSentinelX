function AssetTable({
  assets,
  handleEdit,
  handleDelete,
}) {

  function criticalityColor(level) {
    switch (level) {
      case "Critical":
        return "bg-red-600";

      case "High":
        return "bg-orange-500";

      case "Medium":
        return "bg-yellow-500";

      case "Low":
        return "bg-green-500";

      default:
        return "bg-slate-500";
    }
  }

  function statusColor(status) {
    switch (status) {
      case "Active":
        return "bg-green-600";

      case "Maintenance":
        return "bg-yellow-500";

      case "Retired":
        return "bg-red-600";

      default:
        return "bg-slate-500";
    }
  }

  return (

    <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden mt-8">

      <div className="p-6 border-b border-slate-700">

        <h2 className="text-2xl font-semibold">
          Asset Inventory
        </h2>

      </div>

      <div className="overflow-x-auto">

        <table className="w-full">

          <thead className="bg-slate-800">

            <tr>

              <th className="text-left p-4">Asset</th>

              <th className="text-left p-4">Type</th>

              <th className="text-left p-4">Owner</th>

              <th className="text-left p-4">Department</th>

              <th className="text-left p-4">Criticality</th>

              <th className="text-left p-4">IP Address</th>

              <th className="text-left p-4">Operating System</th>

              <th className="text-left p-4">Status</th>

              <th className="text-left p-4">Actions</th>

            </tr>

          </thead>

          <tbody>

            {assets.map((asset) => (

              <tr
                key={asset.id}
                className="border-t border-slate-700 hover:bg-slate-800"
              >

                <td className="p-4">
                  {asset.asset_name}
                </td>

                <td className="p-4">
                  {asset.asset_type}
                </td>

                <td className="p-4">
                  {asset.owner}
                </td>

                <td className="p-4">
                  {asset.department}
                </td>

                <td className="p-4">

                  <span
                    className={`${criticalityColor(asset.criticality)} px-3 py-1 rounded-full`}
                  >
                    {asset.criticality}
                  </span>

                </td>

                <td className="p-4">
                  {asset.ip_address}
                </td>

                <td className="p-4">
                  {asset.operating_system}
                </td>

                <td className="p-4">

                  <span
                    className={`${statusColor(asset.status)} px-3 py-1 rounded-full`}
                  >
                    {asset.status}
                  </span>

                </td>

                <td className="p-4 flex gap-2">

                  <button
                    onClick={() => handleEdit(asset)}
                    className="bg-yellow-500 hover:bg-yellow-600 px-4 py-2 rounded-lg"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => handleDelete(asset.id)}
                    className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg"
                  >
                    Delete
                  </button>

                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

    </div>

  );

}

export default AssetTable;