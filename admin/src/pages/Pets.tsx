import { RefreshCw, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import StatusPill from "../components/StatusPill";
import { api, type Pet } from "../lib/api";

export default function Pets() {
  const [pets, setPets] = useState<Pet[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadPets = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api.getPets();
      setPets(data.pets);
    } catch (err) {
      setError(err instanceof Error ? err.message : "宠物信息加载失败");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadPets();
  }, []);

  const filteredPets = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    if (!keyword) return pets;
    return pets.filter((pet) =>
      [pet.name, pet.englishName || "", pet.slug, pet.breed, pet.status]
        .join(" ")
        .toLowerCase()
        .includes(keyword),
    );
  }, [pets, query]);

  const totals = {
    all: pets.length,
    available: pets.filter((pet) => pet.status === "available").length,
    adopted: pets.filter((pet) => pet.status === "adopted").length,
  };

  return (
    <div className="page-stack">
      <section className="metric-grid">
        <div className="metric-card">
          <span>全部宠物</span>
          <strong>{totals.all}</strong>
        </div>
        <div className="metric-card">
          <span>APP 可见</span>
          <strong>{totals.available}</strong>
        </div>
        <div className="metric-card">
          <span>已领养</span>
          <strong>{totals.adopted}</strong>
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <p className="section-label">Pet Records</p>
            <h2>所有宠物信息</h2>
          </div>
          <div className="toolbar">
            <label className="search-box">
              <Search size={18} />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索名称、品种或状态" />
            </label>
            <button className="secondary-button" onClick={loadPets} disabled={loading}>
              <RefreshCw size={17} />
              刷新
            </button>
          </div>
        </div>

        {error && <p className="form-error">{error}</p>}

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>宠物</th>
                <th>状态</th>
                <th>年龄</th>
                <th>品种</th>
                <th>距离</th>
                <th>推荐</th>
                <th>URL 标识</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="table-empty">
                    加载中...
                  </td>
                </tr>
              ) : filteredPets.length > 0 ? (
                filteredPets.map((pet) => (
                  <tr key={pet.id}>
                    <td>
                      <div className="pet-cell">
                        <img src={pet.imageUrl} alt={pet.displayName} />
                        <div>
                          <strong>{pet.displayName}</strong>
                          <span>{pet.coatColor} · {pet.size}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <StatusPill status={pet.status} />
                    </td>
                    <td>{pet.ageLabel}</td>
                    <td>{pet.breed}</td>
                    <td>{pet.distanceKm}km</td>
                    <td>{pet.featured ? "是" : "否"}</td>
                    <td className="mono">{pet.slug}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="table-empty">
                    没有匹配的宠物
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
