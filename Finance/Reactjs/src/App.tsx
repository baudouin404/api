import React, { useCallback, useMemo, useState, useEffect } from 'react'
import {
  fetchFinanceSummary,
  fetchAdminFinanceSummary,
  fetchFinanceUsers,
  getFinanceApiBase,
  login,
  createFinanceUser,
  deleteFinanceUser,
  type FinanceSummary,
  type AdminFinanceSummary,
} from './lib/api'

const DEMO_EMAIL = 'demo@gestion.app'
const DEMO_PASSWORD = 'demo12345'
const ADMIN_EMAIL = 'admin@gestion.app'
const ADMIN_PASSWORD = 'admin1'

type SectionId = 'overview' | 'budget' | 'portefeuilles' | 'actifs' | 'admin'

export default function App() {
  const initialFinanceBase = useMemo(() => getFinanceApiBase(), [])
  const [financeBaseUrl] = useState(initialFinanceBase)
  const normalizedFinanceBaseUrl = financeBaseUrl.replace(/\/$/, '')

  const [activeSection, setActiveSection] = useState<SectionId>('overview')
  const [financeToken, setFinanceToken] = useState<string | null>(() => typeof window !== 'undefined' ? localStorage.getItem('gestion_finance_token') : null)
  const [financeSummary, setFinanceSummary] = useState<FinanceSummary | AdminFinanceSummary | null>(null)
  const [financeUsers, setFinanceUsers] = useState<any[]>([])
  
  const [loginEmail, setLoginEmail] = useState(DEMO_EMAIL)
  const [loginPassword, setLoginPassword] = useState(DEMO_PASSWORD)
  const [loginError, setLoginError] = useState<string | null>(null)
  const [loadingAuth, setLoadingAuth] = useState(false)

  const [newFinanceUser, setNewFinanceUser] = useState({ nom: '', email: '', type_utilisateur: 'standard' })

  // Initial load if token exists
  useEffect(() => {
    if (financeToken && !financeSummary) {
      refreshFinanceSummary()
    }
  }, [financeToken])

  const refreshFinanceSummary = async () => {
    if (!financeToken) return
    try {
      // Pour savoir si on est admin, on tente admin, sinon standard. (Simplification pour le boot)
      // Ou on regarde le token si on avait le type. On va faire simple:
      try {
          const dash = await fetchAdminFinanceSummary(normalizedFinanceBaseUrl, financeToken)
          setFinanceSummary(dash)
          const fUsers = await fetchFinanceUsers(normalizedFinanceBaseUrl, financeToken)
          setFinanceUsers(fUsers)
      } catch {
          const dash = await fetchFinanceSummary(normalizedFinanceBaseUrl, financeToken)
          setFinanceSummary(dash)
      }
    } catch (e) {
      logout()
    }
  }

  const handleLogin = async (emailToUse: string, passwordToUse: string) => {
    setLoadingAuth(true)
    setLoginError(null)
    setFinanceSummary(null)
    try {
      const res = await login(normalizedFinanceBaseUrl, emailToUse, passwordToUse)
      setFinanceToken(res.access_token)
      localStorage.setItem('gestion_finance_token', res.access_token)
      if (res.user.type_utilisateur === 'admin') {
          const dash = await fetchAdminFinanceSummary(normalizedFinanceBaseUrl, res.access_token)
          setFinanceSummary(dash)
          const fUsers = await fetchFinanceUsers(normalizedFinanceBaseUrl, res.access_token)
          setFinanceUsers(fUsers)
          setActiveSection('admin')
      } else {
          const dash = await fetchFinanceSummary(normalizedFinanceBaseUrl, res.access_token)
          setFinanceSummary(dash)
          setActiveSection('overview')
      }
    } catch (e) {
      setLoginError(e instanceof Error ? e.message : 'Connexion finance impossible')
    } finally {
      setLoadingAuth(false)
    }
  }

  const loginAsAdmin = () => handleLogin(ADMIN_EMAIL, ADMIN_PASSWORD)
  const loginAsUser = () => handleLogin(loginEmail, loginPassword)
  
  const mockOAuthLogin = (provider: string) => {
      alert(`Connexion avec ${provider} en cours de développement. (Nécessite configuration client ID)`)
  }

  const logout = () => {
    setFinanceToken(null)
    setFinanceSummary(null)
    setFinanceUsers([])
    localStorage.removeItem('gestion_finance_token')
  }

  const handleDeleteFinanceUser = async (id: string | number) => {
    if (!financeToken || !financeSummary) return
    if (!window.confirm("Voulez-vous supprimer cet utilisateur ?")) return
    try {
       await deleteFinanceUser(normalizedFinanceBaseUrl, financeToken, id)
       const fUsers = await fetchFinanceUsers(normalizedFinanceBaseUrl, financeToken)
       setFinanceUsers(fUsers)
    } catch (err: any) {
       alert(err.message)
    }
  }

  const handleAddFinanceUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!financeToken || !financeSummary) return
    if (!newFinanceUser.nom || !newFinanceUser.email) {
      alert("Veuillez remplir le nom et l'email.")
      return
    }
    try {
       await createFinanceUser(normalizedFinanceBaseUrl, financeToken, newFinanceUser)
       setNewFinanceUser({ nom: '', email: '', type_utilisateur: 'standard' })
       const fUsers = await fetchFinanceUsers(normalizedFinanceBaseUrl, financeToken)
       setFinanceUsers(fUsers)
    } catch (err: any) {
       alert(err.message)
    }
  }

  const isAdmin = financeSummary && 'admin' in financeSummary && financeSummary.admin

  if (!financeToken || !financeSummary) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 dark:bg-slate-950">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl overflow-hidden dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <div className="p-8">
            <div className="w-12 h-12 bg-violet-600 rounded-xl flex items-center justify-center mb-6">
               <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Finance API</h2>
            <p className="text-slate-500 mb-6 text-sm dark:text-slate-400">Connectez-vous pour gérer vos opérations financières et portefeuilles.</p>

            <div className="space-y-4">
              <div>
                <input value={loginEmail} onChange={e=>setLoginEmail(e.target.value)} type="email" placeholder="Email" className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:ring-2 focus:ring-violet-500 outline-none transition-all dark:bg-slate-950 dark:border-slate-800 dark:text-white" />
              </div>
              <div>
                <input value={loginPassword} onChange={e=>setLoginPassword(e.target.value)} type="password" placeholder="Mot de passe" className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:ring-2 focus:ring-violet-500 outline-none transition-all dark:bg-slate-950 dark:border-slate-800 dark:text-white" />
              </div>
              {loginError && <p className="text-red-500 text-xs font-semibold">{loginError}</p>}
              
              <button disabled={loadingAuth} onClick={loginAsUser} className="w-full rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white hover:bg-violet-700 transition disabled:opacity-50">
                Se connecter en tant qu'Utilisateur
              </button>
              
              <button disabled={loadingAuth} onClick={loginAsAdmin} className="w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 transition dark:bg-slate-800 dark:hover:bg-slate-700 disabled:opacity-50">
                Se connecter en tant qu'Administrateur
              </button>
            </div>

            <div className="mt-8 flex items-center gap-4">
              <div className="flex-1 h-px bg-slate-200 dark:bg-slate-800"></div>
              <p className="text-xs text-slate-400 uppercase tracking-wider">Ou continuer avec</p>
              <div className="flex-1 h-px bg-slate-200 dark:bg-slate-800"></div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4">
              <button onClick={() => mockOAuthLogin('Google')} className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-3 hover:bg-slate-50 transition dark:border-slate-700 dark:hover:bg-slate-800">
                <svg className="w-5 h-5" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Google</span>
              </button>
              <button onClick={() => mockOAuthLogin('Apple')} className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-3 hover:bg-slate-50 transition dark:border-slate-700 dark:hover:bg-slate-800">
                <svg className="w-5 h-5 text-slate-900 dark:text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M16.365 21.464c-1.144.15-2.285-.506-3.415-.506-1.127 0-2.316.68-3.456.66-1.5-.029-2.89-.877-3.664-2.213-1.575-2.73-2.124-7.7.834-10.373 1.258-1.139 2.873-1.442 4.093-1.42 1.34.026 2.58.914 3.267.914.685 0 2.115-1.042 3.708-.888 1.58.15 3.033.784 3.939 2.12-3.35 1.954-2.83 6.84 1.455 8.647-.736 1.83-1.637 3.513-3.15 3.639-1.28.106-2.58-.58-3.61-.58zM15.426 4.966c.642-.77 1.077-1.848.958-2.923-1.002.046-2.228.67-2.887 1.44-.588.68-1.056 1.776-.921 2.83 1.118.087 2.208-.577 2.85-1.347z"/></svg>
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Apple</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white font-sans overflow-hidden">
      
      {/* Sidebar */}
      <aside className="w-72 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col">
        <div className="h-20 flex items-center px-6 border-b border-slate-200 dark:border-slate-800">
           <div className="w-10 h-10 bg-violet-600 rounded-xl flex items-center justify-center mr-3 shadow-lg shadow-violet-600/20">
             <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
           </div>
           <div>
             <h1 className="font-bold text-lg tracking-tight">API Finance</h1>
             <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">{financeSummary.user.type_utilisateur}</p>
           </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-4 space-y-2">
          <button onClick={() => setActiveSection('overview')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition ${activeSection === 'overview' ? 'bg-violet-50 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'}`}>
             <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path></svg>
             Vue d'ensemble
          </button>
          <button onClick={() => setActiveSection('budget')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition ${activeSection === 'budget' ? 'bg-violet-50 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'}`}>
             <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"></path></svg>
             Budget & Compta
          </button>
          <button onClick={() => setActiveSection('portefeuilles')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition ${activeSection === 'portefeuilles' ? 'bg-violet-50 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'}`}>
             <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path></svg>
             Cartes & Comptes
          </button>
          <button onClick={() => setActiveSection('actifs')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition ${activeSection === 'actifs' ? 'bg-violet-50 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'}`}>
             <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path></svg>
             Investissements
          </button>

          {isAdmin && (
            <div className="pt-4 mt-4 border-t border-slate-200 dark:border-slate-800">
               <button onClick={() => setActiveSection('admin')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition ${activeSection === 'admin' ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'}`}>
                 <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
                 Suivi Global (Admin)
               </button>
            </div>
          )}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800">
           <button onClick={logout} className="w-full flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 rounded-xl transition dark:hover:bg-red-950/30">
               Déconnexion
           </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-950 p-8">
         <header className="mb-8 flex items-center justify-between">
            <h2 className="text-3xl font-bold font-display tracking-tight text-slate-900 dark:text-white capitalize">
               {activeSection === 'overview' ? "Vue d'ensemble" : activeSection === 'budget' ? "Budget & Comptabilité" : activeSection === 'portefeuilles' ? "Portefeuilles & Cartes" : activeSection === 'actifs' ? "Actifs & Investissements" : "Dashboard Administrateur"}
            </h2>
            <div className="flex items-center gap-4 bg-white dark:bg-slate-900 px-4 py-2 rounded-full border border-slate-200 dark:border-slate-800 shadow-sm">
               <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
               <span className="text-sm font-medium text-slate-600 dark:text-slate-300">API Sync: Active</span>
            </div>
         </header>

         {activeSection === 'overview' && (
            <div className="space-y-6">
               <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
                     <p className="text-sm font-semibold uppercase tracking-wider text-slate-500">Comptes & Cartes</p>
                     <p className="mt-2 text-4xl font-bold">{financeSummary?.finance.wallets_count}</p>
                  </div>
                  <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
                     <p className="text-sm font-semibold uppercase tracking-wider text-slate-500">Transactions</p>
                     <p className="mt-2 text-4xl font-bold">{financeSummary?.finance.transactions_count}</p>
                  </div>
                  <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
                     <p className="text-sm font-semibold uppercase tracking-wider text-slate-500">Total Actifs</p>
                     <p className="mt-2 text-4xl font-bold text-emerald-600 dark:text-emerald-400">
                        {financeSummary?.finance.assets_total_value.toLocaleString('fr-FR', {style:'currency', currency:'EUR'})}
                     </p>
                  </div>
                  <div className="bg-gradient-to-br from-violet-600 to-indigo-700 p-6 rounded-3xl border border-transparent shadow-md shadow-violet-500/20 text-white">
                     <p className="text-sm font-semibold uppercase tracking-wider text-white/80">Solde Global</p>
                     <p className="mt-2 text-4xl font-bold">12 450,00 €</p>
                     <p className="mt-2 text-sm text-violet-200">+340.50 € ce mois</p>
                  </div>
               </div>

               <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                 <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <h3 className="text-lg font-bold mb-4">Dernières Transactions (Mock)</h3>
                    <div className="space-y-4">
                       {[
                         {id: 1, title: 'Supermarché', cat: 'Alimentation', amount: '-124.50 €'},
                         {id: 2, title: 'Salaire', cat: 'Revenus', amount: '+3 400.00 €', positive: true},
                         {id: 3, title: 'Abonnement Netflix', cat: 'Loisirs', amount: '-15.99 €'},
                       ].map(t => (
                         <div key={t.id} className="flex justify-between items-center p-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-xl transition">
                           <div className="flex items-center gap-3">
                             <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">🛍️</div>
                             <div>
                               <p className="font-semibold text-sm">{t.title}</p>
                               <p className="text-xs text-slate-500">{t.cat}</p>
                             </div>
                           </div>
                           <span className={`font-semibold ${t.positive ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-white'}`}>{t.amount}</span>
                         </div>
                       ))}
                    </div>
                 </div>
                 <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <h3 className="text-lg font-bold mb-4">Répartition des dépenses</h3>
                    <div className="h-48 flex items-end gap-2 pt-8">
                       <div className="flex-1 bg-violet-100 dark:bg-violet-900/30 rounded-t-xl h-[60%] relative group"><span className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs opacity-0 group-hover:opacity-100 transition">Logement</span></div>
                       <div className="flex-1 bg-violet-200 dark:bg-violet-800/50 rounded-t-xl h-[40%] relative group"><span className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs opacity-0 group-hover:opacity-100 transition">Alimentation</span></div>
                       <div className="flex-1 bg-violet-300 dark:bg-violet-700/60 rounded-t-xl h-[80%] relative group"><span className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs opacity-0 group-hover:opacity-100 transition">Loisirs</span></div>
                       <div className="flex-1 bg-violet-500 rounded-t-xl h-[30%] relative group"><span className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs opacity-0 group-hover:opacity-100 transition">Transports</span></div>
                       <div className="flex-1 bg-violet-700 rounded-t-xl h-[20%] relative group"><span className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs opacity-0 group-hover:opacity-100 transition">Santé</span></div>
                    </div>
                 </div>
               </div>
            </div>
         )}

         {activeSection === 'budget' && (
            <div className="space-y-6">
               <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex gap-8 items-center">
                  <div className="w-32 h-32 rounded-full border-8 border-violet-100 flex items-center justify-center relative">
                     <div className="absolute inset-0 rounded-full border-8 border-violet-600" style={{clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 50%)'}}></div>
                     <span className="text-2xl font-bold">65%</span>
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold">Budget Mensuel</h3>
                    <p className="text-slate-500 mt-2">Vous avez dépensé 1 300 € sur les 2 000 € alloués ce mois-ci.</p>
                    <button className="mt-4 px-5 py-2 bg-slate-900 text-white rounded-xl font-medium dark:bg-white dark:text-slate-900">Ajuster le budget</button>
                  </div>
               </div>
               
               <div className="grid gap-4 mt-6">
                 {['Alimentation', 'Logement', 'Loisirs', 'Transports'].map((cat, i) => (
                   <div key={cat} className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                      <div className="flex justify-between mb-2">
                        <span className="font-semibold">{cat}</span>
                        <span className="text-sm font-medium text-slate-500">{300 + i*150} € / 500 €</span>
                      </div>
                      <div className="w-full bg-slate-100 dark:bg-slate-800 h-3 rounded-full overflow-hidden">
                        <div className="bg-violet-500 h-full rounded-full" style={{width: `${50 + i*10}%`}}></div>
                      </div>
                   </div>
                 ))}
               </div>
            </div>
         )}

         {activeSection === 'portefeuilles' && (
            <div className="space-y-6">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Bank Card Mock */}
                  <div className="bg-gradient-to-br from-slate-800 to-slate-950 p-6 rounded-3xl text-white shadow-xl relative overflow-hidden">
                     <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-5 rounded-full -mr-10 -mt-10"></div>
                     <div className="flex justify-between items-start">
                        <svg className="w-10 h-10" fill="none" viewBox="0 0 36 36"><rect width="36" height="36" rx="8" fill="#F59E0B"/><path d="M12 18a6 6 0 1112 0 6 6 0 01-12 0z" fill="#fff" opacity=".4"/></svg>
                        <span className="font-mono text-lg tracking-widest">VISA</span>
                     </div>
                     <div className="mt-8 font-mono text-2xl tracking-[0.2em]">**** **** **** 4242</div>
                     <div className="mt-4 flex justify-between text-sm uppercase tracking-wider text-slate-400">
                        <span>Cardholder Name</span>
                        <span>Expires</span>
                     </div>
                     <div className="flex justify-between font-medium">
                        <span>{financeSummary?.user.nom || 'UTILISATEUR'}</span>
                        <span>12/28</span>
                     </div>
                  </div>

                  <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-center">
                     <h3 className="text-xl font-bold mb-4">Comptes Multi-Devises</h3>
                     <div className="space-y-3">
                        <div className="flex justify-between items-center p-3 border border-slate-100 dark:border-slate-800 rounded-xl">
                           <span className="font-semibold flex items-center gap-2"><span className="text-2xl">🇪🇺</span> EUR (Principal)</span>
                           <span className="font-bold">12 450.00 €</span>
                        </div>
                        <div className="flex justify-between items-center p-3 border border-slate-100 dark:border-slate-800 rounded-xl">
                           <span className="font-semibold flex items-center gap-2"><span className="text-2xl">🇺🇸</span> USD</span>
                           <span className="font-bold">$4 020.50</span>
                        </div>
                     </div>
                  </div>
               </div>
            </div>
         )}

         {activeSection === 'actifs' && (
            <div className="space-y-6">
               <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex justify-between items-center">
                 <div>
                   <p className="text-sm font-semibold uppercase text-slate-500 tracking-wider">Valeur Totale des Actifs</p>
                   <p className="text-4xl font-bold mt-2 text-indigo-600 dark:text-indigo-400">145 200.00 €</p>
                 </div>
                 <div className="text-right">
                   <p className="text-sm font-semibold text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 px-3 py-1 rounded-full">+4.5% (24h)</p>
                   <p className="text-xs text-slate-500 mt-2">Dernière maj. api finance</p>
                 </div>
               </div>

               <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                 {/* Mock cryptos/stocks */}
                 {[
                   {name: 'Bitcoin', symbol: 'BTC', amount: '0.45', val: '28 400 €', trend: '+2.4%'},
                   {name: 'Ethereum', symbol: 'ETH', amount: '4.2', val: '8 200 €', trend: '-1.1%'},
                   {name: 'Apple Inc.', symbol: 'AAPL', amount: '120 actions', val: '22 500 €', trend: '+0.8%'},
                   {name: 'Assurance Vie', symbol: 'AV', amount: 'Euro', val: '45 000 €', trend: '+0.1%'},
                   {name: 'Livret A', symbol: 'CE', amount: 'Euro', val: '22 950 €', trend: '0.0%'},
                 ].map(asset => (
                    <div key={asset.name} className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition cursor-pointer">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-bold text-lg">{asset.symbol}</h4>
                          <p className="text-xs text-slate-500">{asset.name}</p>
                        </div>
                        <span className={`text-xs font-bold px-2 py-1 rounded-full ${asset.trend.startsWith('+') ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`}>{asset.trend}</span>
                      </div>
                      <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-between items-end">
                        <span className="text-lg font-bold">{asset.val}</span>
                        <span className="text-sm text-slate-500">{asset.amount}</span>
                      </div>
                    </div>
                 ))}
               </div>
            </div>
         )}

         {activeSection === 'admin' && isAdmin && (
            <div className="space-y-6">
              
               <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-2xl font-bold flex items-center gap-3">
                       <span className="w-3 h-3 rounded-full bg-red-500 animate-pulse"></span>
                       Alertes Systèmes (Mock)
                    </h3>
                  </div>
                  <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-4 rounded-xl flex items-center justify-between">
                     <div className="flex items-center gap-4">
                       <div className="w-10 h-10 bg-red-100 dark:bg-red-900/50 rounded-full flex items-center justify-center text-red-600 dark:text-red-400 text-xl">⚠️</div>
                       <div>
                         <p className="font-semibold text-red-900 dark:text-red-200">Alerte: Mouvement suspect détecté</p>
                         <p className="text-sm text-red-700 dark:text-red-400">Transaction atypique de 5000€ bloquée (Utilisateur #34A).</p>
                       </div>
                     </div>
                     <button className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-semibold hover:bg-red-700">Examiner</button>
                  </div>
               </div>

               <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <h3 className="text-2xl font-bold mb-6">Gestion des Utilisateurs</h3>
                  
                  <form onSubmit={handleAddFinanceUser} className="mb-8 flex gap-4 p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50">
                      <input value={newFinanceUser.nom} onChange={e => setNewFinanceUser({...newFinanceUser, nom: e.target.value})} placeholder="Nom complet" className="flex-1 rounded-xl border border-slate-300 px-4 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 outline-none focus:border-violet-500" />
                      <input type="email" value={newFinanceUser.email} onChange={e => setNewFinanceUser({...newFinanceUser, email: e.target.value})} placeholder="Email" className="flex-1 rounded-xl border border-slate-300 px-4 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 outline-none focus:border-violet-500" />
                      <select value={newFinanceUser.type_utilisateur} onChange={e => setNewFinanceUser({...newFinanceUser, type_utilisateur: e.target.value})} className="rounded-xl border border-slate-300 px-4 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 focus:outline-none">
                          <option value="standard">Standard</option>
                          <option value="coach">Coach</option>
                          <option value="admin">Admin</option>
                      </select>
                      <button type="submit" className="rounded-xl bg-slate-900 px-6 py-2 font-semibold text-white shadow-sm hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200 text-sm">
                          Ajouter (pwd: admin1)
                      </button>
                  </form>

                  <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                      <table className="w-full text-left text-sm border-collapse">
                          <thead className="bg-slate-50 dark:bg-slate-900/50">
                              <tr>
                                  <th className="py-3 px-4 font-semibold text-slate-900 dark:text-slate-100 border-b border-slate-200 dark:border-slate-800">ID</th>
                                  <th className="py-3 px-4 font-semibold text-slate-900 dark:text-slate-100 border-b border-slate-200 dark:border-slate-800">Nom</th>
                                  <th className="py-3 px-4 font-semibold text-slate-900 dark:text-slate-100 border-b border-slate-200 dark:border-slate-800">Email</th>
                                  <th className="py-3 px-4 font-semibold text-slate-900 dark:text-slate-100 border-b border-slate-200 dark:border-slate-800">Rôle</th>
                                  <th className="py-3 px-4 font-semibold text-slate-900 dark:text-slate-100 border-b border-slate-200 dark:border-slate-800 text-right">Actions</th>
                              </tr>
                          </thead>
                          <tbody>
                              {financeUsers.length === 0 ? (
                                  <tr><td colSpan={5} className="py-3 px-4 text-center">Aucun utilisateur.</td></tr>
                              ) : financeUsers.map(u => (
                                  <tr key={u.id} className="border-b border-slate-100 dark:border-slate-800/50 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/20 transition">
                                      <td className="py-3 px-4 text-slate-500 font-mono text-xs">#{u.id.substring(0,8)}</td>
                                      <td className="py-3 px-4 font-medium dark:text-slate-200">{u.nom}</td>
                                      <td className="py-3 px-4 text-slate-500">{u.email}</td>
                                      <td className="py-3 px-4">
                                         <span className={`px-2 py-1 rounded-full text-xs font-bold ${u.type_utilisateur === 'admin' ? 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'}`}>
                                            {u.type_utilisateur}
                                         </span>
                                      </td>
                                      <td className="py-3 px-4 text-right">
                                          {financeSummary.user.id !== u.id && (
                                              <button onClick={() => handleDeleteFinanceUser(u.id)} className="text-red-500 hover:text-red-700 font-medium text-sm">Supprimer</button>
                                          )}
                                      </td>
                                  </tr>
                              ))}
                          </tbody>
                      </table>
                  </div>
               </div>
            </div>
         )}
         
      </main>
    </div>
  )
}
