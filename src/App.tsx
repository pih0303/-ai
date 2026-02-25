import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Heart, 
  Plus, 
  Search, 
  MessageSquare, 
  LayoutDashboard, 
  Calendar, 
  Settings,
  ArrowRight,
  Bell,
  UserPlus,
  HandHeart,
  Sparkles,
  Send
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Member, Offering, DashboardStats } from './types';
import { generateWelcomeMessage, pastoralAssistant } from './services/geminiService';
import Markdown from 'react-markdown';

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'members' | 'offerings' | 'ai' | 'prayers'>('dashboard');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [offerings, setOfferings] = useState<Offering[]>([]);
  const [prayers, setPrayers] = useState<any[]>([]);
  const [isRegistering, setIsRegistering] = useState(false);
  const [isAddingOffering, setIsAddingOffering] = useState(false);
  const [isAddingPrayer, setIsAddingPrayer] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // AI Chat State
  const [aiQuery, setAiQuery] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);

  useEffect(() => {
    fetchStats();
    fetchMembers();
    fetchOfferings();
    fetchPrayers();
  }, []);

  const fetchStats = async () => {
    const res = await fetch('/api/stats');
    const data = await res.json();
    setStats(data);
  };

  const fetchMembers = async () => {
    const res = await fetch('/api/members');
    const data = await res.json();
    setMembers(data);
  };

  const fetchOfferings = async () => {
    const res = await fetch('/api/offerings');
    const data = await res.json();
    setOfferings(data);
  };

  const fetchPrayers = async () => {
    const res = await fetch('/api/prayers');
    const data = await res.json();
    setPrayers(data);
  };

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const memberData = Object.fromEntries(formData.entries());

    try {
      const res = await fetch('/api/members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(memberData),
      });
      const newMember = await res.json();
      
      // Generate Welcome Message
      const welcomeMsg = await generateWelcomeMessage(newMember.name);
      alert(`새가족 등록 완료!\n\n[자동 발송 예정 환영 메시지]:\n${welcomeMsg}`);
      
      setIsRegistering(false);
      fetchMembers();
      fetchStats();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddOffering = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const offeringData = Object.fromEntries(formData.entries());

    try {
      await fetch('/api/offerings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...offeringData,
          amount: parseInt(offeringData.amount as string)
        }),
      });
      setIsAddingOffering(false);
      fetchOfferings();
      fetchStats();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddPrayer = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const prayerData = Object.fromEntries(formData.entries());

    try {
      await fetch('/api/prayers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(prayerData),
      });
      setIsAddingPrayer(false);
      fetchPrayers();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAiAsk = async () => {
    if (!aiQuery.trim()) return;
    setIsAiLoading(true);
    try {
      const response = await pastoralAssistant(aiQuery);
      setAiResponse(response || '');
    } catch (err) {
      console.error(err);
    } finally {
      setIsAiLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-church-bg font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-black/5 flex flex-col">
        <div className="p-8">
          <h1 className="text-2xl font-bold text-church-primary flex items-center gap-2">
            <Sparkles className="w-6 h-6" />
            이음교회 AI
          </h1>
          <p className="text-xs text-gray-400 mt-1 uppercase tracking-widest font-medium">Pastoral Assistant</p>
        </div>

        <nav className="flex-1 px-4 space-y-2">
          <SidebarItem 
            icon={<LayoutDashboard size={20} />} 
            label="대시보드" 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')} 
          />
          <SidebarItem 
            icon={<Users size={20} />} 
            label="교인 관리" 
            active={activeTab === 'members'} 
            onClick={() => setActiveTab('members')} 
          />
          <SidebarItem 
            icon={<HandHeart size={20} />} 
            label="헌금 관리" 
            active={activeTab === 'offerings'} 
            onClick={() => setActiveTab('offerings')} 
          />
          <SidebarItem 
            icon={<Heart size={20} />} 
            label="기도 제목" 
            active={activeTab === 'prayers'} 
            onClick={() => setActiveTab('prayers')} 
          />
          <SidebarItem 
            icon={<MessageSquare size={20} />} 
            label="AI 목회 비서" 
            active={activeTab === 'ai'} 
            onClick={() => setActiveTab('ai')} 
          />
        </nav>

        <div className="p-4 border-t border-black/5">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-church-bg/50">
            <div className="w-10 h-10 rounded-full bg-church-primary/10 flex items-center justify-center text-church-primary font-bold">
              목
            </div>
            <div>
              <p className="text-sm font-medium">담임목사님</p>
              <p className="text-xs text-gray-500">관리자 모드</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">
              {activeTab === 'dashboard' && '평안하신가요?'}
              {activeTab === 'members' && '교인 디렉토리'}
              {activeTab === 'offerings' && '헌금 기록'}
              {activeTab === 'prayers' && '기도 제목'}
              {activeTab === 'ai' && 'AI 목회 지원'}
            </h2>
            <p className="text-gray-500">
              {new Date().toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}
            </p>
          </div>
          <div className="flex gap-4">
            <button className="p-2 rounded-full bg-white border border-black/5 text-gray-400 hover:text-church-primary transition-colors">
              <Bell size={20} />
            </button>
            <button 
              onClick={() => {
                if (activeTab === 'offerings') setIsAddingOffering(true);
                else if (activeTab === 'prayers') setIsAddingPrayer(true);
                else setIsRegistering(true);
              }}
              className="btn-primary flex items-center gap-2"
            >
              <Plus size={18} />
              {activeTab === 'offerings' ? '헌금 등록' : activeTab === 'prayers' ? '기도 등록' : '새가족 등록'}
            </button>
          </div>
        </header>

        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard 
                  label="전체 교인" 
                  value={stats?.memberCount || 0} 
                  unit="명" 
                  icon={<Users className="text-blue-500" />} 
                />
                <StatCard 
                  label="이번 달 헌금" 
                  value={stats?.totalOffering.toLocaleString() || 0} 
                  unit="원" 
                  icon={<Heart className="text-rose-500" />} 
                />
                <StatCard 
                  label="새가족 (최근 30일)" 
                  value={stats?.recentMembers.length || 0} 
                  unit="명" 
                  icon={<UserPlus className="text-emerald-500" />} 
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Recent Members */}
                <div className="card p-6">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold text-lg">최근 등록 교인</h3>
                    <button onClick={() => setActiveTab('members')} className="text-xs text-church-primary font-medium flex items-center gap-1">
                      전체보기 <ArrowRight size={12} />
                    </button>
                  </div>
                  <div className="space-y-4">
                    {stats?.recentMembers.map((member) => (
                      <div key={member.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 font-medium">
                            {member.name[0]}
                          </div>
                          <div>
                            <p className="font-medium">{member.name}</p>
                            <p className="text-xs text-gray-400">{member.registration_date.split(' ')[0]}</p>
                          </div>
                        </div>
                        <span className="text-xs px-2 py-1 bg-emerald-50 text-emerald-600 rounded-full font-medium">새가족</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* AI Insight */}
                <div className="card p-6 bg-church-primary text-white">
                  <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                    <Sparkles size={20} />
                    오늘의 목회 인사이트
                  </h3>
                  <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm">
                    <p className="text-sm leading-relaxed opacity-90">
                      "이번 주에는 새가족이 3명 등록되었습니다. 특히 청년부 성장이 눈에 띕니다. 
                      환영 심방을 계획해보시는 건 어떨까요? AI 비서가 심방 메시지 초안을 작성해드릴 수 있습니다."
                    </p>
                  </div>
                  <button 
                    onClick={() => setActiveTab('ai')}
                    className="mt-6 w-full py-3 bg-white text-church-primary rounded-xl font-bold hover:bg-gray-100 transition-colors"
                  >
                    AI 비서에게 물어보기
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'members' && (
            <motion.div 
              key="members"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="card"
            >
              <div className="p-6 border-b border-black/5 flex justify-between items-center">
                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input 
                    type="text" 
                    placeholder="교인 이름 검색..." 
                    className="w-full pl-10 pr-4 py-2 rounded-full bg-gray-100 border-none focus:ring-2 focus:ring-church-primary/20"
                  />
                </div>
              </div>
              <table className="w-full text-left">
                <thead>
                  <tr className="text-xs uppercase tracking-wider text-gray-400 border-b border-black/5">
                    <th className="px-6 py-4 font-medium">이름</th>
                    <th className="px-6 py-4 font-medium">연락처</th>
                    <th className="px-6 py-4 font-medium">등록일</th>
                    <th className="px-6 py-4 font-medium">상태</th>
                    <th className="px-6 py-4 font-medium"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/5">
                  {members.map((member) => (
                    <tr key={member.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-medium text-gray-900">{member.name}</div>
                        <div className="text-xs text-gray-400">{member.email}</div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{member.phone}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{member.registration_date.split(' ')[0]}</td>
                      <td className="px-6 py-4">
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                          member.status === 'active' ? 'bg-blue-50 text-blue-600' : 'bg-gray-100 text-gray-500'
                        }`}>
                          {member.status === 'active' ? '출석' : '휴면'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button className="text-gray-400 hover:text-church-primary">
                          <Settings size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </motion.div>
          )}

          {activeTab === 'offerings' && (
            <motion.div 
              key="offerings"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="card"
            >
              <div className="p-6 border-b border-black/5 flex justify-between items-center bg-gray-50/50">
                <h3 className="font-bold">최근 헌금 내역</h3>
                <div className="text-sm text-gray-500">
                  총 합계: <span className="font-bold text-church-primary">{stats?.totalOffering.toLocaleString()}원</span>
                </div>
              </div>
              <table className="w-full text-left">
                <thead>
                  <tr className="text-xs uppercase tracking-wider text-gray-400 border-b border-black/5">
                    <th className="px-6 py-4 font-medium">날짜</th>
                    <th className="px-6 py-4 font-medium">성도명</th>
                    <th className="px-6 py-4 font-medium">항목</th>
                    <th className="px-6 py-4 font-medium text-right">금액</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/5">
                  {offerings.map((offering) => (
                    <tr key={offering.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 text-sm text-gray-600">{offering.date.split(' ')[0]}</td>
                      <td className="px-6 py-4 font-medium">{offering.member_name || '익명'}</td>
                      <td className="px-6 py-4">
                        <span className="text-xs px-2 py-1 bg-amber-50 text-amber-700 rounded-full font-medium">
                          {offering.type}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right font-mono font-bold text-gray-900">
                        {offering.amount.toLocaleString()}원
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </motion.div>
          )}

          {activeTab === 'prayers' && (
            <motion.div 
              key="prayers"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
            >
              {prayers.map((prayer) => (
                <div key={prayer.id} className="card p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-church-primary/10 flex items-center justify-center text-church-primary font-bold text-xs">
                          {prayer.member_name?.[0] || '익'}
                        </div>
                        <span className="font-bold text-sm">{prayer.member_name || '익명 성도'}</span>
                      </div>
                      <span className="text-xs text-gray-400">{prayer.date.split(' ')[0]}</span>
                    </div>
                    <p className="text-gray-700 text-sm leading-relaxed italic">"{prayer.content}"</p>
                  </div>
                  <div className="mt-6 flex justify-end">
                    <button className="text-xs flex items-center gap-1 text-church-primary font-medium hover:underline">
                      <Sparkles size={12} /> AI 위로 메시지 작성
                    </button>
                  </div>
                </div>
              ))}
            </motion.div>
          )}

          {activeTab === 'ai' && (
            <motion.div 
              key="ai"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="max-w-4xl mx-auto space-y-6"
            >
              <div className="card p-8 bg-gradient-to-br from-white to-church-bg">
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-16 h-16 rounded-2xl bg-church-primary flex items-center justify-center text-white shadow-lg shadow-church-primary/20">
                    <Sparkles size={32} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold">AI 목회 지원 센터</h3>
                    <p className="text-gray-500">설교 준비, 교인 상담, 행정 업무를 도와드립니다.</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="relative">
                    <textarea 
                      value={aiQuery}
                      onChange={(e) => setAiQuery(e.target.value)}
                      placeholder="무엇을 도와드릴까요? (예: '새가족 환영 심방 메시지 작성해줘', '이번 주 설교 주제 추천해줘')"
                      className="w-full h-32 p-4 rounded-2xl border border-black/5 focus:ring-2 focus:ring-church-primary/20 focus:outline-none resize-none bg-white shadow-inner"
                    />
                    <button 
                      onClick={handleAiAsk}
                      disabled={isAiLoading || !aiQuery.trim()}
                      className="absolute bottom-4 right-4 p-3 bg-church-primary text-white rounded-xl shadow-lg hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:scale-100"
                    >
                      {isAiLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Send size={20} />}
                    </button>
                  </div>

                  {aiResponse && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-6 rounded-2xl bg-white border border-church-primary/10 shadow-sm"
                    >
                      <div className="flex items-center gap-2 mb-4 text-church-primary font-bold text-sm">
                        <Sparkles size={16} />
                        AI 비서의 응답
                      </div>
                      <div className="prose prose-sm max-w-none text-gray-700 leading-relaxed">
                        <Markdown>{aiResponse}</Markdown>
                      </div>
                    </motion.div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <AiToolCard 
                  title="설교 개요 작성" 
                  description="본문과 주제를 입력하면 설교의 뼈대를 잡아드립니다."
                  icon={<Calendar className="text-blue-500" />}
                  onClick={() => setAiQuery("이번 주일 설교를 위해 '로마서 8:28' 본문으로 '고난 속의 소망'이라는 주제의 설교 개요를 작성해줘.")}
                />
                <AiToolCard 
                  title="심방 메시지 생성" 
                  description="교인의 상황에 맞는 따뜻한 위로와 격려의 메시지를 작성합니다."
                  icon={<Heart className="text-rose-500" />}
                  onClick={() => setAiQuery("오랫동안 교회에 나오지 못한 성도님께 보낼 따뜻한 안부와 격려의 메시지를 작성해줘.")}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Modals */}
      <AnimatePresence>
        {isRegistering && (
          <Modal title="새가족 등록" onClose={() => setIsRegistering(false)}>
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">이름 *</label>
                <input name="name" required className="input-field" placeholder="성함 입력" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">연락처</label>
                  <input name="phone" className="input-field" placeholder="010-0000-0000" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">이메일</label>
                  <input name="email" type="email" className="input-field" placeholder="example@mail.com" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">주소</label>
                <input name="address" className="input-field" placeholder="거주지 주소" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">참고 사항</label>
                <textarea name="notes" className="input-field h-24 resize-none" placeholder="인도자, 가족 관계 등" />
              </div>
              <button type="submit" disabled={loading} className="w-full btn-primary py-3 font-bold mt-4">
                {loading ? '등록 중...' : '등록하기'}
              </button>
            </form>
          </Modal>
        )}

        {isAddingOffering && (
          <Modal title="헌금 등록" onClose={() => setIsAddingOffering(false)}>
            <form onSubmit={handleAddOffering} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">성도 선택</label>
                <select name="member_id" className="input-field">
                  <option value="">익명</option>
                  {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">헌금 종류</label>
                <select name="type" className="input-field">
                  <option value="십일조">십일조</option>
                  <option value="주일헌금">주일헌금</option>
                  <option value="감사헌금">감사헌금</option>
                  <option value="선교헌금">선교헌금</option>
                  <option value="건축헌금">건축헌금</option>
                  <option value="기타">기타</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">금액 (원)</label>
                <input name="amount" type="number" required className="input-field" placeholder="금액 입력" />
              </div>
              <button type="submit" disabled={loading} className="w-full btn-primary py-3 font-bold mt-4">
                {loading ? '저장 중...' : '저장하기'}
              </button>
            </form>
          </Modal>
        )}

        {isAddingPrayer && (
          <Modal title="기도 제목 등록" onClose={() => setIsAddingPrayer(false)}>
            <form onSubmit={handleAddPrayer} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">성도 선택</label>
                <select name="member_id" className="input-field">
                  <option value="">익명</option>
                  {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">기도 제목</label>
                <textarea name="content" required className="input-field h-32 resize-none" placeholder="기도하고 싶은 내용을 적어주세요." />
              </div>
              <button type="submit" disabled={loading} className="w-full btn-primary py-3 font-bold mt-4">
                {loading ? '등록 중...' : '등록하기'}
              </button>
            </form>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}

function SidebarItem({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
        active 
          ? 'bg-church-primary text-white shadow-lg shadow-church-primary/20' 
          : 'text-gray-500 hover:bg-gray-100'
      }`}
    >
      {icon}
      <span className="font-medium">{label}</span>
    </button>
  );
}

function StatCard({ label, value, unit, icon }: { label: string, value: string | number, unit: string, icon: React.ReactNode }) {
  return (
    <div className="card p-6 flex items-center gap-4">
      <div className="w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center">
        {icon}
      </div>
      <div>
        <p className="text-sm text-gray-500 font-medium">{label}</p>
        <p className="text-2xl font-bold text-gray-900">
          {value}<span className="text-sm font-normal text-gray-400 ml-1">{unit}</span>
        </p>
      </div>
    </div>
  );
}

function AiToolCard({ title, description, icon, onClick }: { title: string, description: string, icon: React.ReactNode, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className="card p-6 text-left hover:border-church-primary/30 transition-all group"
    >
      <div className="flex items-center gap-3 mb-3">
        <div className="p-2 rounded-lg bg-gray-50 group-hover:bg-church-primary/10 transition-colors">
          {icon}
        </div>
        <h4 className="font-bold">{title}</h4>
      </div>
      <p className="text-sm text-gray-500 leading-relaxed">{description}</p>
    </button>
  );
}

function Modal({ title, children, onClose }: { title: string, children: React.ReactNode, onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/20 backdrop-blur-sm"
      />
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden"
      >
        <div className="p-6 border-b border-black/5 flex justify-between items-center">
          <h3 className="text-xl font-bold">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <Plus className="rotate-45" size={24} />
          </button>
        </div>
        <div className="p-6">
          {children}
        </div>
      </motion.div>
    </div>
  );
}
