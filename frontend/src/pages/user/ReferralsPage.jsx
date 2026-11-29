import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api, ApiError } from '../../api/client';
import { Icon } from '../../components/Icon';
import '../../styles/userTheme.css';
import '../../styles/referralPage.css';

const TABS = [
  { key: 'overview', label: 'সংক্ষিপ্ত বর্ণনা' },
  { key: 'rewards', label: 'পুরস্কার' },
  { key: 'earnings', label: 'আয়' },
  { key: 'records', label: 'রেকর্ডস' },
];

/* Milestone ladder — display only; progress comes from the real referral count. */
const MILESTONES = [
  { invites: 3, reward: 38 },
  { invites: 7, reward: 48 },
  { invites: 12, reward: 58 },
  { invites: 20, reward: 108 },
  { invites: 60, reward: 308 },
  { invites: 100, reward: 508 },
  { invites: 200, reward: 1008 },
  { invites: 500, reward: 3008 },
  { invites: 1000, reward: 5008 },
  { invites: 2000, reward: 10008 },
  { invites: 3000, reward: 15008 },
  { invites: 5000, reward: 30008 },
];

const money = (n) => `৳ ${Number(n || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const sameDay = (a, b) => a.toDateString() === b.toDateString();

export function ReferralsPage() {
  const { accessToken } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('overview');
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const loadData = async () => {
    setIsLoading(true);
    setError('');
    try {
      const res = await api.getMyReferrals(accessToken);
      setData(res);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'রেফারেল তথ্য লোড করা যায়নি');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken]);

  const referralLink = data?.referralCode
    ? `${window.location.origin}/register?ref=${data.referralCode}`
    : '';

  const handleCopyLink = () => {
    if (!referralLink) return;
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleGenerateLink = async () => {
    if (isGenerating) return;
    setIsGenerating(true);
    setStatusMsg('');
    try {
      const res = await api.regenerateReferralCode(accessToken);
      setData((prev) => (prev ? { ...prev, referralCode: res.referralCode } : prev));
      setStatusMsg('✓ নতুন রেফারেল লিংক সফলভাবে তৈরি হয়েছে!');
      setTimeout(() => setStatusMsg(''), 3000);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'লিংক জেনারেট করতে ব্যর্থ হয়েছে');
    } finally {
      setIsGenerating(false);
    }
  };

  const shareText = `🔥 CkasH Gaming প্ল্যাটফর্মে যোগ দিন এবং জিতুন দুর্দান্ত সব বোনাস! আমার রেফারেল লিংক থেকে রেজিস্ট্রেশন করুন: ${referralLink}`;
  const openShare = (url) => {
    if (!referralLink) return;
    window.open(url, '_blank');
  };
  const enc = encodeURIComponent;
  const SHARES = [
    { key: 'fb', label: 'f', bg: '#1877f2', url: `https://www.facebook.com/sharer/sharer.php?u=${enc(referralLink)}` },
    { key: 'x', label: '𝕏', bg: '#0b0f14', url: `https://twitter.com/intent/tweet?text=${enc(shareText)}` },
    { key: 'tg', label: '➤', bg: '#229ed9', url: `https://t.me/share/url?url=${enc(referralLink)}&text=${enc(shareText)}` },
    { key: 'wa', label: '✆', bg: '#25d366', url: `https://wa.me/?text=${enc(shareText)}` },
    { key: 'mail', label: '✉', bg: '#0ea5a4', url: `mailto:?subject=${enc('CkasH Gaming')}&body=${enc(shareText)}` },
  ];

  const formatResetTime = (iso) => {
    if (!iso) return null;
    const diffMs = new Date(iso).getTime() - Date.now();
    if (diffMs <= 0) return 'এখনই রিসেট হচ্ছে';
    const hours = Math.floor(diffMs / (3600 * 1000));
    const mins = Math.floor((diffMs % (3600 * 1000)) / (60 * 1000));
    return `${hours} ঘণ্টা ${mins} মিনিট পর`;
  };

  const users = data?.referredUsers ?? [];
  const bonusAmount = data?.bonusAmount ?? '10';
  const total = data?.totalLifetimeCount ?? users.length;

  const stats = useMemo(() => {
    const today = new Date();
    const yesterday = new Date(Date.now() - 86400000);
    let todayEarn = 0;
    let yEarn = 0;
    let all = 0;
    const byDay = {};
    users.forEach((u) => {
      const d = new Date(u.createdAt);
      const amt = Number(u.bonusAmount || 0);
      all += amt;
      if (sameDay(d, today)) todayEarn += amt;
      if (sameDay(d, yesterday)) yEarn += amt;
      const k = d.toLocaleDateString();
      byDay[k] = byDay[k] || { date: k, amount: 0, count: 0 };
      byDay[k].amount += amt;
      byDay[k].count += 1;
    });
    return { todayEarn, yEarn, all, days: Object.values(byDay) };
  }, [users]);

  if (isLoading) {
    return (
      <div className="ref-page">
        <div className="ref-loading">রেফারেল ড্যাশবোর্ড লোড হচ্ছে...</div>
      </div>
    );
  }

  const hasCode = Boolean(data?.referralCode);
  const remainingQuota = data?.remainingQuota ?? 0;
  const nextMilestone = MILESTONES.find((m) => total < m.invites);
  const levelIdx = MILESTONES.filter((m) => total >= m.invites).length;

  return (
    <div className="ref-page">
      <div className="ref-topbar">
        <button type="button" className="ref-back" onClick={() => navigate(-1)} aria-label="Back">
          <Icon name="caret-left" size={22} />
        </button>
        <h1>বন্ধুদের আমন্ত্রণ জানান</h1>
      </div>

      <div className="ref-tabs" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            className={`ref-tab${tab === t.key ? ' active' : ''}`}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="ref-body">
        {error && <div className="ref-error">{error}</div>}

        {/* ═══════ OVERVIEW ═══════ */}
        {tab === 'overview' && (
          <>
            <div className="ref-stats">
              <div className="ref-stat s1"><span>আজকের আয়</span><b>{money(stats.todayEarn)}</b></div>
              <div className="ref-stat s2"><span>গতকালের আয়</span><b>{money(stats.yEarn)}</b></div>
              <div className="ref-stat s2"><span>সুপারিশকারী</span><b>{total}</b></div>
              <div className="ref-stat s1">
                <span>বাকি কোটা</span>
                <b>{remainingQuota}{data?.maxReferrals ? ` / ${data.maxReferrals}` : ''}</b>
              </div>
            </div>

            <div className="ref-share-title">আপনার বন্ধুদের সাথে শেয়ার করুন</div>

            {!hasCode ? (
              <div className="ref-generate">
                <p>এখনই আপনার ব্যক্তিগত রেফারেল লিংক তৈরি করে বন্ধুদের ইনভাইট করা শুরু করুন!</p>
                <button type="button" className="ref-cta" onClick={handleGenerateLink} disabled={isGenerating}>
                  {isGenerating ? 'লিংক তৈরি হচ্ছে...' : '✨ রেফারেল লিংক তৈরি করুন'}
                </button>
              </div>
            ) : (
              <div className="ref-share">
                <div className="ref-link-row">
                  <input type="text" readOnly value={referralLink} />
                  <button type="button" className={`ref-copy${copied ? ' done' : ''}`} onClick={handleCopyLink} aria-label="Copy link">
                    {copied ? <Icon name="check" size={18} /> : <Icon name="plus" size={18} />}
                  </button>
                </div>
                <div className="ref-social">
                  {SHARES.map((s) => (
                    <button
                      key={s.key}
                      type="button"
                      className="ref-social-btn"
                      style={{ background: s.bg }}
                      onClick={() => openShare(s.url)}
                    >
                      {s.label}
                    </button>
                  ))}
                  <button type="button" className="ref-newcode" onClick={handleGenerateLink} disabled={isGenerating}>
                    {isGenerating ? '...' : 'নতুন কোড নিন'}
                  </button>
                </div>
                <div className="ref-code">
                  রেফারেল কোড: <b>{data?.referralCode}</b>
                </div>
              </div>
            )}
            {statusMsg && <div className="ref-ok">{statusMsg}</div>}

            <div className="ref-banner b-blue">
              <div className="ref-banner-ico">🏆</div>
              <div className="ref-banner-title">রাজস্ব লক্ষ্যমাত্রা</div>
              <div className="ref-banner-amt">৳ {Number(1000).toLocaleString()}.00</div>
              <p>
                {nextMilestone
                  ? `আরও ${nextMilestone.invites - total} জন বন্ধুকে আমন্ত্রণ জানান এবং পুরস্কার জিতুন`
                  : 'আপনি সর্বোচ্চ স্তরে পৌঁছেছেন!'}
              </p>
            </div>

            <h2 className="ref-h2">প্রাপ্ত পুরস্কার</h2>
            <div className="ref-reward-card">
              <div className="ref-reward-ico">🌟</div>
              <div>
                <div className="ref-reward-name">আমন্ত্রণ পুরস্কার</div>
                <div className="ref-reward-amt">{money(stats.all)}</div>
                <div className="ref-reward-sub">প্রতি রেফারে ৳{bonusAmount} • মোট {total} জন</div>
              </div>
            </div>
            <div className="ref-reward-card">
              <div className="ref-reward-ico">🏅</div>
              <div>
                <div className="ref-reward-name">সাফল্য পুরস্কার</div>
                <div className="ref-reward-amt">{money(0)}</div>
                <div className="ref-reward-sub">{levelIdx} টি মাইলফলক সম্পন্ন</div>
              </div>
            </div>

            <div className="ref-banner b-pink">
              <div className="ref-banner-ico">💌</div>
              <div className="ref-banner-title">আয় হিসাবনিকেতন</div>
              <div className="ref-banner-amt">৳ {Number(1000).toLocaleString()}.00</div>
              <p>বন্ধুদের আমন্ত্রণ করুন, প্রতিটি রেজিস্ট্রেশনে ক্যাশ বোনাস পান</p>
              <p className="ref-banner-small">
                {data?.mode === 'window'
                  ? `প্রতি ${data?.resetWindowHours} ঘণ্টায় রিসেট (${formatResetTime(data?.nextResetAt) ?? 'সক্রিয়'})`
                  : 'সর্বোচ্চ মোট লাইফটাইম লিমিট'}
              </p>
            </div>

            <div className="ref-level-card">
              <div className="ref-level-head">
                <b>আমার স্তর</b>
                <button type="button" className="ref-rule-btn" onClick={() => setTab('rewards')}>● নিয়ম</button>
              </div>
              <div className="ref-level">L{levelIdx + 1}</div>
              <div className="ref-level-note">
                {nextMilestone ? `পরবর্তী স্তর: ${nextMilestone.invites} জন (${total}/${nextMilestone.invites})` : 'এটি সর্বোচ্চ স্তর'}
              </div>
            </div>

            <div className="ref-rules">
              <h3>রেফার করার নিয়মাবলী</h3>
              <ol>
                <li>লিংক কপি করুন বা সোশ্যাল বাটনে শেয়ার করুন।</li>
                <li>বন্ধু রেজিস্ট্রেশন করলেই আপনার ওয়ালেটে <b>৳{bonusAmount}</b> জমা হবে।</li>
                <li>কোটা শেষ হলে নতুন রেজিস্ট্রেশন সাময়িক বন্ধ থাকবে; টাইম উইন্ডো পার হলে কোটা রিসেট হবে।</li>
              </ol>
              <div className="ref-warn">
                ⚠️ <b>সতর্কতা:</b> একই ডিভাইসে বা একই নম্বরে ফেক একাউন্ট খুলে বোনাস নেওয়ার চেষ্টা করলে একাউন্ট ও বোনাস বাতিল হতে পারে।
              </div>
            </div>
          </>
        )}

        {/* ═══════ REWARDS ═══════ */}
        {tab === 'rewards' && (
          <>
            <div className="ref-expire">Not expired</div>
            {MILESTONES.map((m, i) => {
              const pct = Math.min(100, (total / m.invites) * 100);
              return (
                <div className="ref-ms" key={m.invites}>
                  <div className="ref-ms-top">
                    <span className={`ref-ms-ico c${i % 6}`}>
                      <Icon name="trophy" weight="bold" size={20} />
                    </span>
                    <div className="ref-ms-info">
                      <b>{m.invites} Invites</b>
                      <small>Reward: ৳{m.reward.toLocaleString()}</small>
                    </div>
                    <span className="ref-ms-count">{Math.min(total, m.invites)}/{m.invites}</span>
                  </div>
                  <div className="ref-bar"><i style={{ width: `${pct}%` }} /></div>
                </div>
              );
            })}
          </>
        )}

        {/* ═══════ EARNINGS ═══════ */}
        {tab === 'earnings' && (
          <>
            <div className="ref-stats">
              <div className="ref-stat s1"><span>মোট আয়</span><b>{money(stats.all)}</b></div>
              <div className="ref-stat s2"><span>আজকের আয়</span><b>{money(stats.todayEarn)}</b></div>
            </div>
            <h2 className="ref-h2">দৈনিক আয়</h2>
            {stats.days.length === 0 ? (
              <div className="ref-empty">এখনও কোনো আয় নেই।</div>
            ) : (
              stats.days.map((d) => (
                <div className="ref-row" key={d.date}>
                  <div>
                    <b>{d.date}</b>
                    <small>{d.count} জন রেফার</small>
                  </div>
                  <span className="ref-plus">+৳{d.amount}</span>
                </div>
              ))
            )}
          </>
        )}

        {/* ═══════ RECORDS ═══════ */}
        {tab === 'records' && (
          <>
            <h2 className="ref-h2">আমন্ত্রিত বন্ধুদের তালিকা ({users.length} জন)</h2>
            {users.length === 0 ? (
              <div className="ref-empty">
                <p>এখনও কোনো বন্ধুকে রেফার করা হয়নি।</p>
                <p>লিংক কপি করে বন্ধুদের সাথে শেয়ার করুন!</p>
              </div>
            ) : (
              users.map((friend) => (
                <div className="ref-row" key={friend.id}>
                  <div>
                    <b>{friend.name}</b>
                    <small>{friend.phone} • {new Date(friend.createdAt).toLocaleDateString()}</small>
                  </div>
                  <span className="ref-plus">+৳{friend.bonusAmount}</span>
                </div>
              ))
            )}
          </>
        )}
      </div>
    </div>
  );
}
