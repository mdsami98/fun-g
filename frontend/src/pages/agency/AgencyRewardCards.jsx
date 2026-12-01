import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../api/client';

const ICON_OPTIONS = [
  { key: 'wheel', label: '🎡 চাকা / হুইল' },
  { key: 'slot', label: '🎰 স্লট মেশিন' },
  { key: 'gift', label: '🎁 গিফট বক্স' },
  { key: 'egg', label: '🥚 সোনার ডিম' },
  { key: 'phone', label: '📱 মোবাইল অ্যাপ' },
  { key: 'trophy', label: '🏆 ট্রফি' },
  { key: 'diamond', label: '💎 ডায়মন্ড' },
  { key: 'money', label: '💰 মানি ব্যাগ' },
];

const THEME_OPTIONS = [
  { key: 'crimson', label: 'গাঢ় লাল (Crimson Red)', gradient: 'linear-gradient(135deg, #a80f28 0%, #dc2626 50%, #7f1d1d 100%)' },
  { key: 'orange-red', label: 'কমলা-লাল (Orange Red)', gradient: 'linear-gradient(135deg, #ea580c 0%, #dc2626 50%, #9a3412 100%)' },
  { key: 'gold', label: 'সোনালী / গোল্ডেন (Gold Amber)', gradient: 'linear-gradient(135deg, #d97706 0%, #b45309 50%, #78350f 100%)' },
  { key: 'emerald', label: 'পান্না সবুজ (Emerald)', gradient: 'linear-gradient(135deg, #059669 0%, #047857 50%, #064e3b 100%)' },
  { key: 'blue', label: 'রয়েল ব্লু (Royal Blue)', gradient: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 50%, #1e3a8a 100%)' },
];

export function AgencyRewardCards() {
  const { accessToken } = useAuth();
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCard, setEditingCard] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Form State
  const [title, setTitle] = useState('');
  const [statusBadge, setStatusBadge] = useState('অসম্পূর্ণ');
  const [terms, setTerms] = useState('');
  const [iconKey, setIconKey] = useState('wheel');
  const [themeColor, setThemeColor] = useState('crimson');
  const [buttonText, setButtonText] = useState('দাবি করুন');
  const [expiresInDays, setExpiresInDays] = useState('1');
  const [sortOrder, setSortOrder] = useState('0');

  const fetchCards = async () => {
    if (!accessToken) return;
    try {
      const data = await api.getAgencyRewardCards(accessToken);
      setCards(data || []);
    } catch (err) {
      console.error('Failed to load reward cards', err);
      setErrorMsg('পুরস্কার কার্ড লোড করা যায়নি।');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCards();
  }, [accessToken]);

  const openCreateModal = () => {
    setEditingCard(null);
    setTitle('');
    setStatusBadge('অসম্পূর্ণ');
    setTerms('');
    setIconKey('wheel');
    setThemeColor('crimson');
    setButtonText('দাবি করুন');
    setExpiresInDays('1');
    setSortOrder((cards.length + 1).toString());
    setErrorMsg('');
    setModalOpen(true);
  };

  const openEditModal = (card) => {
    setEditingCard(card);
    setTitle(card.title || '');
    setStatusBadge(card.statusBadge || 'অসম্পূর্ণ');
    setTerms(card.terms || '');
    setIconKey(card.iconKey || 'wheel');
    setThemeColor(card.themeColor || 'crimson');
    setButtonText(card.buttonText || 'দাবি করুন');
    setSortOrder(card.sortOrder?.toString() || '0');
    setErrorMsg('');
    setModalOpen(true);
  };

  const handleToggleStatus = async (item) => {
    try {
      await api.toggleAgencyRewardCardStatus(accessToken, item.id, !item.isActive);
      setCards((prev) =>
        prev.map((c) => (c.id === item.id ? { ...c, isActive: !c.isActive } : c)),
      );
      setSuccessMsg('স্ট্যাটাস সফলভাবে পরিবর্তন করা হয়েছে।');
      setTimeout(() => setSuccessMsg(''), 2500);
    } catch (err) {
      alert(err.message || 'স্ট্যাটাস পরিবর্তন ব্যর্থ হয়েছে।');
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`আপনি কি নিশ্চিত যে "${item.title}" কার্ডটি মুছে ফেলতে চান?`)) {
      return;
    }
    try {
      await api.deleteAgencyRewardCard(accessToken, item.id);
      setCards((prev) => prev.filter((c) => c.id !== item.id));
      setSuccessMsg(`"${item.title}" কার্ডটি মুছে ফেলা হয়েছে।`);
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      alert(err.message || 'কার্ড মোছা সম্ভব হয়নি।');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!title.trim()) {
      setErrorMsg('অনুগ্রহ করে কার্ডের শিরোনাম দিন।');
      return;
    }

    setSubmitting(true);
    try {
      const now = new Date();
      const expiresAt = new Date(now.getTime() + Number(expiresInDays || 1) * 24 * 3600 * 1000).toISOString();

      const payload = {
        title: title.trim(),
        statusBadge: statusBadge.trim() || 'অসম্পূর্ণ',
        terms: terms.trim(),
        iconKey,
        themeColor,
        watermark: iconKey,
        buttonText: buttonText.trim() || 'দাবি করুন',
        sortOrder: Number(sortOrder) || 0,
        expiresAt,
      };

      if (editingCard) {
        const updated = await api.updateAgencyRewardCard(accessToken, editingCard.id, payload);
        setCards((prev) => prev.map((c) => (c.id === editingCard.id ? updated : c)));
        setSuccessMsg('কার্ড সফলভাবে আপডেট করা হয়েছে!');
      } else {
        const created = await api.createAgencyRewardCard(accessToken, payload);
        setCards((prev) => [...prev, created]);
        setSuccessMsg('নতুন পুরস্কার কার্ড সফলভাবে তৈরি হয়েছে!');
      }

      setModalOpen(false);
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      setErrorMsg(err.message || 'সংরক্ষণ ব্যর্থ হয়েছে।');
    } finally {
      setSubmitting(false);
    }
  };

  const getThemeGradient = (key) => {
    const found = THEME_OPTIONS.find((t) => t.key === key);
    return found ? found.gradient : THEME_OPTIONS[0].gradient;
  };

  const getIconEmoji = (key) => {
    switch (key) {
      case 'wheel': return '🎡';
      case 'slot': return '🎰';
      case 'gift': return '🎁';
      case 'egg': return '🥚';
      case 'phone': return '📱';
      case 'trophy': return '🏆';
      case 'diamond': return '💎';
      case 'money': return '💰';
      default: return '🎁';
    }
  };

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '24px 16px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: '#f8fafc', margin: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
            <span>🎁</span> পুরস্কার কার্ড ব্যবস্থাপনা (Reward Popup Cards)
          </h1>
          <p style={{ color: '#94a3b8', fontSize: 13, marginTop: 4 }}>
            হোম পেজে ব্যবহারকারীকে দেখানো &quot;পুরস্কার&quot; পপআপের কার্ডগুলো এখান থেকে যোগ, এডিট বা বন্ধ করুন।
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          style={{
            background: 'linear-gradient(135deg, #e5133a, #a80f28)',
            color: '#ffffff',
            border: 'none',
            borderRadius: 10,
            padding: '10px 20px',
            fontSize: 14,
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 4px 14px rgba(229, 19, 58, 0.35)',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <span>＋</span> নতুন পুরস্কার যোগ করুন
        </button>
      </div>

      {successMsg && (
        <div style={{ background: 'rgba(34, 197, 94, 0.15)', border: '1px solid #22c55e', color: '#4ade80', padding: 12, borderRadius: 8, marginBottom: 16, fontSize: 13 }}>
          {successMsg}
        </div>
      )}

      {errorMsg && !modalOpen && (
        <div style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid #ef4444', color: '#f87171', padding: 12, borderRadius: 8, marginBottom: 16, fontSize: 13 }}>
          {errorMsg}
        </div>
      )}

      {/* Cards List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: 40, color: '#94a3b8' }}>পুরস্কার তালিকা লোড হচ্ছে...</div>
      ) : cards.length === 0 ? (
        <div style={{ background: '#090d16', border: '1px dashed #334155', borderRadius: 12, padding: 40, textAlign: 'center' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🎁</div>
          <div style={{ fontSize: 16, fontWeight: 700, color: '#f8fafc', marginBottom: 6 }}>এখনও কোনো পুরস্কার কার্ড নেই</div>
          <p style={{ color: '#94a3b8', fontSize: 13, marginBottom: 16 }}>&quot;নতুন পুরস্কার যোগ করুন&quot; বাটনে চাপ দিয়ে প্রথম কার্ড তৈরি করুন।</p>
          <button
            type="button"
            onClick={openCreateModal}
            style={{ background: '#e5133a', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 18px', fontWeight: 700, cursor: 'pointer' }}
          >
            কার্ড তৈরি করুন
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
          {cards.map((card) => (
            <div
              key={card.id}
              style={{
                background: '#090d16',
                border: card.isActive ? '1px solid rgba(229, 19, 58, 0.3)' : '1px solid #1e293b',
                borderRadius: 14,
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                opacity: card.isActive ? 1 : 0.6,
                transition: 'all 0.2s',
              }}
            >
              {/* Mini Card Preview header */}
              <div
                style={{
                  background: getThemeGradient(card.themeColor),
                  padding: '14px 14px',
                  color: '#ffffff',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                <div style={{ position: 'absolute', right: 10, top: 10, fontSize: 50, opacity: 0.15, pointerEvents: 'none' }}>
                  {getIconEmoji(card.iconKey)}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>
                      {getIconEmoji(card.iconKey)}
                    </div>
                    <span style={{ background: '#1e293b', color: '#38bdf8', padding: '2px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700 }}>
                      {card.statusBadge || 'অসম্পূর্ণ'}
                    </span>
                  </div>

                  <span style={{ fontSize: 12, fontWeight: 700, color: '#fde047', fontFamily: 'monospace' }}>
                    {card.expiresAt ? 'সময় বাকি' : 'স্থায়ী'}
                  </span>
                </div>

                <div style={{ fontSize: 15, fontWeight: 800, lineHeight: 1.3, marginBottom: 12, minHeight: 38 }}>
                  {card.title}
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <span style={{ background: '#f97316', color: '#fff', padding: '5px 14px', borderRadius: 20, fontSize: 12, fontWeight: 800, boxShadow: '0 2px 8px rgba(0,0,0,0.3)' }}>
                    {card.buttonText || 'দাবি করুন'}
                  </span>
                </div>
              </div>

              {/* Card Admin Body & Controls */}
              <div style={{ padding: '14px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 12 }}>
                  <strong style={{ color: '#cbd5e1' }}>টিকিটের শর্ত:</strong> {card.terms || 'কোনো শর্ত নির্ধারণ করা হয়নি।'}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #1e293b', paddingTop: 12, marginTop: 'auto' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 12, color: card.isActive ? '#4ade80' : '#64748b' }}>
                    <input
                      type="checkbox"
                      checked={card.isActive}
                      onChange={() => handleToggleStatus(card)}
                      style={{ cursor: 'pointer' }}
                    />
                    {card.isActive ? 'সক্রিয় (Active)' : 'নিষ্ক্রিয় (Off)'}
                  </label>

                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      onClick={() => openEditModal(card)}
                      style={{ background: '#1e293b', color: '#38bdf8', border: 'none', borderRadius: 6, padding: '4px 10px', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
                    >
                      ✏️ এডিট
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(card)}
                      style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#ef4444', border: 'none', borderRadius: 6, padding: '4px 10px', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal: Create or Edit Card */}
      {modalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.75)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: 16,
          }}
          onClick={() => setModalOpen(false)}
        >
          <div
            style={{
              background: '#0f172a',
              border: '1px solid #334155',
              borderRadius: 16,
              width: '100%',
              maxWidth: 540,
              padding: 24,
              color: '#f8fafc',
              maxHeight: '90vh',
              overflowY: 'auto',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 style={{ fontSize: 18, fontWeight: 800, margin: 0 }}>
                {editingCard ? '✏️ পুরস্কার কার্ড এডিট করুন' : '＋ নতুন পুরস্কার কার্ড তৈরি করুন'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: 20, cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            {errorMsg && (
              <div style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid #ef4444', color: '#f87171', padding: 10, borderRadius: 8, marginBottom: 16, fontSize: 12 }}>
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
                  কার্ডের শিরোনাম (Title) *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="যেমন: আমাদের প্রতিদিনের টপ-আপ ড্রতে একটি iPhone 17 Pro Max..."
                  style={{ width: '100%', background: '#090d16', border: '1px solid #334155', borderRadius: 8, padding: '10px 12px', color: '#fff', fontSize: 13, outline: 'none' }}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6 }}>
                    স্ট্যাটাস ব্যাজ (Badge)
                  </label>
                  <input
                    type="text"
                    value={statusBadge}
                    onChange={(e) => setStatusBadge(e.target.value)}
                    placeholder="অসম্পূর্ণ"
                    style={{ width: '100%', background: '#090d16', border: '1px solid #334155', borderRadius: 8, padding: '8px 10px', color: '#fff', fontSize: 13 }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6 }}>
                    বাটন টেক্সট (Button Label)
                  </label>
                  <input
                    type="text"
                    value={buttonText}
                    onChange={(e) => setButtonText(e.target.value)}
                    placeholder="দাবি করুন"
                    style={{ width: '100%', background: '#090d16', border: '1px solid #334155', borderRadius: 8, padding: '8px 10px', color: '#fff', fontSize: 13 }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6 }}>
                    আইকন (Icon)
                  </label>
                  <select
                    value={iconKey}
                    onChange={(e) => setIconKey(e.target.value)}
                    style={{ width: '100%', background: '#090d16', border: '1px solid #334155', borderRadius: 8, padding: '8px 10px', color: '#fff', fontSize: 13 }}
                  >
                    {ICON_OPTIONS.map((opt) => (
                      <option key={opt.key} value={opt.key}>{opt.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6 }}>
                    কালার থিম (Theme)
                  </label>
                  <select
                    value={themeColor}
                    onChange={(e) => setThemeColor(e.target.value)}
                    style={{ width: '100%', background: '#090d16', border: '1px solid #334155', borderRadius: 8, padding: '8px 10px', color: '#fff', fontSize: 13 }}
                  >
                    {THEME_OPTIONS.map((t) => (
                      <option key={t.key} value={t.key}>{t.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6 }}>
                    মেয়াদ (দিন) / Expiry Days
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="90"
                    value={expiresInDays}
                    onChange={(e) => setExpiresInDays(e.target.value)}
                    style={{ width: '100%', background: '#090d16', border: '1px solid #334155', borderRadius: 8, padding: '8px 10px', color: '#fff', fontSize: 13 }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6 }}>
                    ক্রম (Sort Order)
                  </label>
                  <input
                    type="number"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                    style={{ width: '100%', background: '#090d16', border: '1px solid #334155', borderRadius: 8, padding: '8px 10px', color: '#fff', fontSize: 13 }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6 }}>
                  টিকিটের শর্তাবলী (Terms & Conditions)
                </label>
                <textarea
                  rows="3"
                  value={terms}
                  onChange={(e) => setTerms(e.target.value)}
                  placeholder="টিকিটের শর্ত ড্রপডাউনে যা লেখা দেখাবে..."
                  style={{ width: '100%', background: '#090d16', border: '1px solid #334155', borderRadius: 8, padding: '10px 12px', color: '#fff', fontSize: 13, resize: 'vertical' }}
                />
              </div>

              {/* Live Preview Box */}
              <div style={{ marginTop: 8, borderTop: '1px solid #1e293b', paddingTop: 12 }}>
                <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 8, fontWeight: 700 }}>👁️ লাইভ প্রিভিউ (Live Card Preview):</div>
                <div
                  style={{
                    background: getThemeGradient(themeColor),
                    borderRadius: 12,
                    padding: '14px',
                    color: '#fff',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  <div style={{ position: 'absolute', right: 10, top: 10, fontSize: 50, opacity: 0.15 }}>
                    {getIconEmoji(iconKey)}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontSize: 18 }}>{getIconEmoji(iconKey)}</span>
                      <span style={{ background: '#1e293b', color: '#38bdf8', padding: '2px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700 }}>
                        {statusBadge || 'অসম্পূর্ণ'}
                      </span>
                    </div>
                    <span style={{ fontSize: 12, color: '#fde047', fontFamily: 'monospace' }}>23:59:59</span>
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 10 }}>
                    {title || 'কার্ডের শিরোনাম এখানে দেখা যাবে...'}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <span style={{ background: '#f97316', color: '#fff', padding: '5px 14px', borderRadius: 20, fontSize: 12, fontWeight: 800 }}>
                      {buttonText || 'দাবি করুন'}
                    </span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 12 }}>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  style={{ background: '#334155', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 18px', fontWeight: 700, cursor: 'pointer' }}
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  style={{ background: 'linear-gradient(135deg, #e5133a, #a80f28)', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 22px', fontWeight: 700, cursor: 'pointer' }}
                >
                  {submitting ? 'সংরক্ষণ হচ্ছে...' : editingCard ? 'আপডেট করুন' : 'তৈরি করুন'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
