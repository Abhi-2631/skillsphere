import React, { useState, useMemo, useEffect, useRef } from 'react';
import {Eye , EyeOff,} from 'lucide-react';
import { authApi, profileApi, discoverApi, eventsApi, teamsApi, projectsApi, communitiesApi, messagesApi, getToken, setToken, UNAUTHORIZED_EVENT } from './api/client';
import {
  Compass,
  Calendar,
  Users,
  FolderGit2,
  MessageSquare,
  Globe,
  User,
  Search,
  Sun,
  Moon,
  Plus,
  Bell,
  Menu,
  X,
  Check,
  Send,
  Star,
  Sparkles,
  Code2,
  Languages,
  GraduationCap,
  MapPin,
  Clock,
  ArrowLeft,
  UserPlus,
  CheckCircle2,
  Trash2,
  Edit3,
  Award,
  Hash,
  ExternalLink,
  Filter,
  LogOut,
  ShieldCheck,
} from 'lucide-react';

const SKILL_LEVELS = ['Exploring', 'Beginner', 'Intermediate', 'Advanced', 'Expert'];
const LANGUAGE_LEVELS = ['Basic', 'Conversational', 'Fluent', 'Native'];
const EVENT_CATEGORIES = ['All', 'Hackathon', 'CodeFest', 'Competition', 'Workshop'];

const LEVEL_STYLES = {
  Exploring: {
    badge: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    bar: 'w-1/5 bg-slate-400',
  },
  Beginner: {
    badge: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800',
    bar: 'w-2/5 bg-sky-500',
  },
  Intermediate: {
    badge: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800',
    bar: 'w-3/5 bg-blue-500',
  },
  Advanced: {
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800',
    bar: 'w-4/5 bg-indigo-500',
  },
  Expert: {
    badge: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800',
    bar: 'w-full bg-gradient-to-r from-blue-500 to-purple-600',
  },
};

const EMPTY_USER = {
  id: '',
  name: '',
  email: '',
  initials: 'SS',
  avatarGradient: 'from-purple-600 to-blue-600',
  college: '',
  branch: '',
  year: '1st Year',
  bio: '',
  skills: [],
  languages: [],
  interests: [],
  projects: [],
};

export default function App() {
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem('skillsphere_theme') === 'dark';
    } catch {
      return false;
    }
  });
  const [activeTab, setActiveTab] = useState('discover');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [toast, setToast] = useState(null);

  // Step 2: Real JWT Auth & Session State connected to Spring Boot (/api/auth & /api/profile/me)
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);

  // Core App Data
  const [user, setUser] = useState(EMPTY_USER);
  const [students, setStudents] = useState([]);
  const [events, setEvents] = useState([]);
  const [teams, setTeams] = useState([]);
  const [projects, setProjects] = useState([]);
  const [communities, setCommunities] = useState([]);
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState('');
  const [taskInputs, setTaskInputs] = useState({});
  const [wsConnected, setWsConnected] = useState(false);
  const [knownBranches, setKnownBranches] = useState([]);
  const [discoverPage, setDiscoverPage] = useState(0);
  const [hasMoreStudents, setHasMoreStudents] = useState(false);
  const [eventsPage, setEventsPage] = useState(0);
  const [hasMoreEvents, setHasMoreEvents] = useState(false);
  const chatsRef = useRef([]);
  const activeChatIdRef = useRef('');
  const activeTabRef = useRef('discover');
  const toastTimerRef = useRef(null);
  const [authMode, setAuthMode] = useState('login');
  const [authError, setAuthError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [editingTeamId, setEditingTeamId] = use9999999999999999999999999State(null);
  const [authForm, setAuthForm] = useState({
    name: '',
    email: '',
    password: '',
    college: '',
    branch: '',
    year: '2nd Year',
  });

  const mapBackendProfile = (p) => {
    const cleanName = p.fullName || 'Student';
    const parts = cleanName.trim().split(/\s+/);
    const initials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
        : cleanName.slice(0, 2).toUpperCase();
    return {
      id: String(p.id),
      name: cleanName,
      email: p.email,
      initials,
      avatarGradient: 'from-purple-600 to-blue-600',
      college: p.college || '',
      branch: p.branch || '',
      year: p.academicYear || '1st Year',
      bio: p.bio || '',
      skills: p.skills || [],
      languages: p.languages || [],
      interests: p.interests || [],
      projects: p.projects || [],
    };
  };

  const mapBackendStudent = (st, currentEmail) => {
    const cleanName = st.fullName || 'Student';
    const parts = cleanName.trim().split(/\s+/);
    const initials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
        : cleanName.slice(0, 2).toUpperCase();
    return {
      id: String(st.id),
      name: cleanName,
      initials,
      avatarGradient: 'from-violet-600 to-blue-600',
      college: st.college || '',
      branch: st.branch || '',
      year: st.academicYear || '1st Year',
      bio: st.bio || '',
      skills: st.skills || [],
      languages: st.languages || [],
      interests: st.interests || [],
      projects: st.projects || [],
      connectionStatus: st.connectionStatus || 'NONE',
      connectionId: st.connectionId || null,
      connectedEmails: st.connectionStatus === 'CONNECTED' ? [currentEmail] : [],
      pendingEmails: st.connectionStatus === 'PENDING_SENT' ? [currentEmail] : [],
    };
  };

  const mapBackendEvent = (ev, currentEmail) => ({
    id: String(ev.id),
    title: ev.title,
    category: ev.category,
    organizer: ev.organizer,
    date: ev.date,
    mode: ev.mode || 'Online',
    prize: ev.prize || 'Certificates',
    participants: ev.participants ?? 0,
    registeredEmails: ev.registered ? [currentEmail] : [],
    tags: ev.tags || [],
    description: ev.description || '',
  });

  const mapBackendTeam = (t) => ({
    id: String(t.id),
    name: t.name,
    event: t.event || 'General Collaboration',
    lead: t.lead,
    college: t.college || '',
    membersCount: t.membersCount ?? 1,
    maxMembers: t.maxMembers ?? 4,
    neededRoles: t.neededRoles || [],
    skillsRequired: t.skillsRequired || [],
    description: t.description || '',
    membershipStatus: t.membershipStatus || 'NONE',
    isOwner: Boolean(t.isOwner),
    pendingApplicants: t.pendingApplicants || [],
    acceptedMembers: t.acceptedMembers || [],
  });

  const mapBackendProject = (p, currentEmail) => ({
    id: String(p.id),
    title: p.title,
    author: p.author,
    isOwner: Boolean(p.isOwner),
    stage: p.stage,
    stars: p.stars ?? 0,
    starredEmails: p.starred ? [currentEmail] : [],
    collaboratorEmails: p.joined ? [currentEmail] : [],
    collaborators: p.collaborators ?? 0,
    stack: p.stack || [],
    description: p.description || '',
    tasks: p.tasks || [],
  });

  const mapBackendCommunity = (c, currentEmail) => ({
    id: String(c.id),
    name: c.name,
    category: c.category,
    members: c.members ?? 0,
    memberEmails: c.joined ? [currentEmail] : [],
    description: c.description || '',
    posts: (c.posts || []).map((p) => ({
      id: String(p.id),
      author: p.author,
      time: new Date(p.time).toLocaleString(),
      content: p.content,
      canDelete: Boolean(p.canDelete),
    })),
  });

  const mapBackendConversation = (conv, currentEmail) => {
    const parts = (conv.name || 'Chat').trim().split(/\s+/);
    const initials = parts.length >= 2 ? `${parts[0][0]}${parts[1][0]}`.toUpperCase() : (conv.name || 'CH').slice(0, 2).toUpperCase();
    return {
      id: conv.id,
      ownerEmail: currentEmail,
      type: conv.type,
      targetId: conv.targetId,
      name: conv.name,
      initials,
      gradient: conv.type === 'Team' ? 'from-fuchsia-600 to-blue-600' : 'from-violet-600 to-indigo-500',
      subtitle: conv.subtitle || '',
      unread: 0,
      messages: (conv.messages || []).map((m) => ({
        id: String(m.id),
        sender: m.sender,
        text: m.text,
        time: new Date(m.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isMe: m.isMe,
      })),
    };
  };

  const loadDiscoverAndEvents = async (currentEmail) => {
    const results = await Promise.allSettled([
      discoverApi.list(),
      eventsApi.list(),
      teamsApi.list(),
      projectsApi.list(),
      communitiesApi.list(),
      messagesApi.conversations(),
    ]);
    if (results[0].status === 'fulfilled') {
      const mappedStudents = results[0].value.map((st) => mapBackendStudent(st, currentEmail));
      setStudents(mappedStudents);
      setKnownBranches((prev) => Array.from(new Set([...prev, ...mappedStudents.map((s) => s.branch).filter(Boolean)])));
    }
    if (results[1].status === 'fulfilled') setEvents(results[1].value.map((ev) => mapBackendEvent(ev, currentEmail)));
    if (results[2].status === 'fulfilled') setTeams(results[2].value.map((t) => mapBackendTeam(t)));
    if (results[3].status === 'fulfilled') setProjects(results[3].value.map((p) => mapBackendProject(p, currentEmail)));
    if (results[4].status === 'fulfilled') {
      const mappedComms = results[4].value.map((c) => mapBackendCommunity(c, currentEmail));
      setCommunities(mappedComms);
      if (mappedComms.length > 0) setSelectedCommunityId((prev) => prev || mappedComms[0].id);
    }
    if (results[5].status === 'fulfilled') {
      const mappedChats = results[5].value.map((cv) => mapBackendConversation(cv, currentEmail));
      setChats(mappedChats);
      if (mappedChats.length > 0) setActiveChatId((prev) => prev || mappedChats[0].id);
    }
    if (results.some((r) => r.status === 'rejected')) {
      showToast('Some sections could not refresh right now');
    }
  };

  useEffect(() => { chatsRef.current = chats; }, [chats]);
  useEffect(() => { activeChatIdRef.current = activeChatId; }, [activeChatId]);
  useEffect(() => { activeTabRef.current = activeTab; }, [activeTab]);

  // Refresh active tab data on tab switch, and poll messages every 15s while on Messages tab if WS disconnected
  useEffect(() => {
    if (!isAuthenticated || !user?.email) return;
    const email = user.email;
    const refreshTab = async () => {
      try {
        if (activeTab === 'discover') {
          const list = (await discoverApi.list({ q: studentSearch.trim(), level: skillLevelFilter, branch: branchFilter })).map((st) => mapBackendStudent(st, email));
          setStudents(list);
          setKnownBranches((prev) => Array.from(new Set([...prev, ...list.map((s) => s.branch).filter(Boolean)])));
        } else if (activeTab === 'events') {
          setEvents((await eventsApi.list({ category: eventCategory, q: eventSearch.trim() })).map((ev) => mapBackendEvent(ev, email)));
        }
        else if (activeTab === 'teams') setTeams((await teamsApi.list()).map((t) => mapBackendTeam(t)));
        else if (activeTab === 'projects') setProjects((await projectsApi.list()).map((p) => mapBackendProject(p, email)));
        else if (activeTab === 'communities') {
          const list = (await communitiesApi.list()).map((c) => mapBackendCommunity(c, email));
          setCommunities(list);
        } else if (activeTab === 'messages') {
          const convs = (await messagesApi.conversations()).map((cv) => mapBackendConversation(cv, email));
          setChats((prev) => {
            const serverIds = new Set(convs.map((c) => c.id));
            const drafts = prev.filter((c) => c.type === 'Direct' && c.messages.length === 0 && !serverIds.has(c.id));
            return [...drafts, ...convs];
          });
        }
      } catch {
        // silent background refresh failure
      }
    };
    refreshTab();
    if (activeTab === 'messages' && !wsConnected) {
      const timer = setInterval(refreshTab, 15000);
      return () => clearInterval(timer);
    }
  }, [activeTab, isAuthenticated, user?.email, wsConnected]);

  // Phase 5B: Real-time WebSocket listener with automatic exponential-backoff reconnect
  useEffect(() => {
    if (!isAuthenticated || !user?.email) {
      setWsConnected(false);
      return;
    }
    const email = user.email;
    let disposed = false;
    let socket = null;
    let reconnectTimer = null;
    let retryDelay = 1000;

    const connect = () => {
      if (disposed) return;
      const token = getToken();
      if (!token) return;
      const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${proto}//${window.location.host}/api/ws/chat`;
      try {
        socket = new WebSocket(wsUrl);
        socket.onopen = () => {
          if (disposed) return;
          socket.send(JSON.stringify({ type: 'AUTH', token }));
        };
        socket.onerror = () => {
          if (!disposed) setWsConnected(false);
        };
        socket.onclose = () => {
          if (disposed) return;
          setWsConnected(false);
          reconnectTimer = setTimeout(() => {
            retryDelay = Math.min(retryDelay * 2, 15000);
            connect();
          }, retryDelay);
        };
        socket.onmessage = async (event) => {
          try {
            const data = JSON.parse(event.data);
            if (data.type === 'AUTH_OK') {
              retryDelay = 1000;
              setWsConnected(true);
              return;
            }
            if (data.type !== 'NEW_MESSAGE' || !data.message) return;
            const incoming = {
              id: String(data.message.id),
              sender: data.message.sender,
              text: data.message.text,
              time: new Date(data.message.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              isMe: false,
            };
            const isViewingChat =
              activeTabRef.current === 'messages' && activeChatIdRef.current === data.conversationId;
            const existsInState = chatsRef.current.some((c) => c.id === data.conversationId);

               if (data.type === 'TEAM_UPDATE') {
              const res = await fetch('/api/teams', {
                headers: { Authorization: `Bearer ${getToken()}` },
              });
              if (res.ok) {
                const updatedTeams = await res.json();
                setTeams(updatedTeams);
              }
              return;
            }

            if (existsInState) {
              setChats((prev) =>
                prev.map((c) => {
                  if (c.id !== data.conversationId) return c;
                  if (c.messages.some((m) => m.id === incoming.id)) return c;
                  return {
                    ...c,
                    unread: isViewingChat ? 0 : c.unread + 1,
                    messages: [...c.messages, incoming],
                  };
                })
              );
            } else {
              const convs = (await messagesApi.conversations()).map((cv) => {
                const mapped = mapBackendConversation(cv, email);
                if (mapped.id === data.conversationId && !isViewingChat) {
                  return { ...mapped, unread: 1 };
                }
                return mapped;
              });
              setChats((prev) => {
                const serverIds = new Set(convs.map((c) => c.id));
                const drafts = prev.filter((c) => c.type === 'Direct' && c.messages.length === 0 && !serverIds.has(c.id));
                return [...drafts, ...convs];
              });
            }
          } catch {
            // ignore malformed frames
          }
        };
      } catch {
        if (!disposed) setWsConnected(false);
      }
    };

    connect();
    return () => {
      disposed = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (socket && (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING)) {
        socket.close();
      }
      setWsConnected(false);
    };
  }, [isAuthenticated, user?.email]);

  const clearSessionState = () => {
    setToken('');
    setIsAuthenticated(false);
    setUser(EMPTY_USER);
    setStudents([]);
    setKnownBranches([]);
    setEvents([]);
    setTeams([]);
    setProjects([]);
    setCommunities([]);
    setChats([]);
    setSelectedStudentId(null);
    setSelectedCommunityId('');
    setActiveChatId('');
    setNotificationsOpen(false);
    setMobileMenuOpen(false);
  };

  useEffect(() => {
    const handleUnauthorized = () => {
      clearSessionState();
      setAuthMode('login');
      setAuthError('Your session expired. Please sign in again.');
    };
    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
    const token = getToken();
    if (!token) {
      setAuthLoading(false);
      return () => window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
    }
    profileApi
      .getMe()
      .then((profile) => {
        const mapped = mapBackendProfile(profile);
        setUser(mapped);
        setIsAuthenticated(true);
        loadDiscoverAndEvents(mapped.email);
      })
      .catch(() => {
        setToken('');
        setIsAuthenticated(false);
      })
      .finally(() => setAuthLoading(false));
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
  }, []);


  // Discover filters
  const [studentSearch, setStudentSearch] = useState('');
  const [skillLevelFilter, setSkillLevelFilter] = useState('All');
  const [branchFilter, setBranchFilter] = useState('All');
  const [selectedStudentId, setSelectedStudentId] = useState(null);

  // Events filters & modal
  const [eventCategory, setEventCategory] = useState('All');
  const [eventSearch, setEventSearch] = useState('');
  const [showEventModal, setShowEventModal] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: '',
    category: 'Hackathon',
    organizer: '',
    date: '',
    mode: 'Online',
    prize: '',
    tags: '',
    description: '',
  });

  // Teams modal
  const [showTeamModal, setShowTeamModal] = useState(false);
    const [viewingProfile, setViewingProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(false);

  const handleViewStudentProfile = async (studentId) => {
    if (!studentId) return;
    setLoadingProfile(true);
    try {
      const res = await fetch(`/api/profile/me/student/${studentId}`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (!res.ok) throw new Error('Failed to load profile');
      const data = await res.json();
      setViewingProfile(data);
    } catch (err) {
      console.error('Could not load student profile:', err);
    } finally {
      setLoadingProfile(false);
    }
  };

  const [newTeam, setNewTeam] = useState({
    name: '',
    event: '',
    maxMembers: 4,
    neededRoles: '',
    skillsRequired: '',
    description: '',
  });

  // Projects modal
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [newProject, setNewProject] = useState({
    title: '',
    stage: 'Idea / Recruiting',
    stack: '',
    description: '',
  });

  // Communities state & modal
  const [selectedCommunityId, setSelectedCommunityId] = useState('');
  const [communityPostInput, setCommunityPostInput] = useState('');
  const [showCommunityModal, setShowCommunityModal] = useState(false);
  const [newCommunity, setNewCommunity] = useState({
    name: '',
    category: 'Engineering',
    description: '',
  });

  // Messaging state
  const [mobileChatListOpen, setMobileChatListOpen] = useState(true);
  const [messageInput, setMessageInput] = useState('');

  // Profile editing state
  const [editingBio, setEditingBio] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: '',
    college: '',
    branch: '',
    year: '1st Year',
    bio: '',
  });
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillLevel, setNewSkillLevel] = useState('Intermediate');
  const [newLangName, setNewLangName] = useState('');
  const [newLangLevel, setNewLangLevel] = useState('Conversational');
  const [newInterest, setNewInterest] = useState('');
  const [newUserProject, setNewUserProject] = useState({ title: '', stack: '', description: '' });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem('skillsphere_theme', darkMode ? 'dark' : 'light');
    } catch {
      // ignore storage failures in restricted contexts
    }
  }, [darkMode]);

  useEffect(() => () => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
  }, []);

  // Debounced server-side search & filtering for Discover (>50 records supported)
  useEffect(() => {
    if (!isAuthenticated || !user?.email || activeTab !== 'discover') return;
    const email = user.email;
    const timer = setTimeout(async () => {
      try {
        const list = (await discoverApi.list({
          q: studentSearch.trim(),
          level: skillLevelFilter,
          branch: branchFilter,
          page: 0,
          size: 50,
        })).map((st) => mapBackendStudent(st, email));
        setStudents(list);
        setDiscoverPage(0);
        setHasMoreStudents(list.length === 50);
        setKnownBranches((prev) => Array.from(new Set([...prev, ...list.map((s) => s.branch).filter(Boolean)])));
      } catch {
        // ignore transient search error
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [studentSearch, skillLevelFilter, branchFilter, activeTab, isAuthenticated, user?.email]);

  // Debounced server-side search & filtering for Events (>50 records supported)
  useEffect(() => {
    if (!isAuthenticated || !user?.email || activeTab !== 'events') return;
    const email = user.email;
    const timer = setTimeout(async () => {
      try {
        const list = (await eventsApi.list({
          category: eventCategory,
          q: eventSearch.trim(),
          page: 0,
          size: 50,
        })).map((ev) => mapBackendEvent(ev, email));
        setEvents(list);
        setEventsPage(0);
        setHasMoreEvents(list.length === 50);
      } catch {
        // ignore transient search error
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [eventCategory, eventSearch, activeTab, isAuthenticated, user?.email]);

  const showToast = (msg) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(msg);
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  const navItems = [
    { id: 'discover', label: 'Discover', icon: Compass },
    { id: 'events', label: 'Online Events', icon: Calendar },
    { id: 'teams', label: 'Team Formation', icon: Users },
    { id: 'projects', label: 'Projects', icon: FolderGit2 },
    { id: 'communities', label: 'Communities', icon: Globe },
    { id: 'messages', label: 'Messages', icon: MessageSquare, badge: chats.filter((c) => c.ownerEmail === user.email).reduce((acc, c) => acc + c.unread, 0) },
    { id: 'profile', label: 'My Profile', icon: User },
  ];

  // Derived lists
  const branches = useMemo(() => {
    const unique = Array.from(new Set([...knownBranches, ...students.map((s) => s.branch)].filter(Boolean)));
    return ['All', ...unique];
  }, [knownBranches, students]);

  const selectedStudent = useMemo(
    () => students.find((s) => s.id === selectedStudentId) || null,
    [students, selectedStudentId]
  );

  const filteredStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    return students.filter((s) => {
      const matchesBranch = branchFilter === 'All' || s.branch === branchFilter;
      const matchingSkills = q
        ? s.skills.filter((sk) => sk.name.toLowerCase().includes(q))
        : [];
      const matchesNonSkillQuery =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.college.toLowerCase().includes(q) ||
        s.branch.toLowerCase().includes(q) ||
        s.languages.some((l) => l.name.toLowerCase().includes(q)) ||
        s.interests.some((i) => i.toLowerCase().includes(q));

      if (!matchesBranch) return false;
      if (q && matchingSkills.length > 0 && !matchesNonSkillQuery) {
        return (
          skillLevelFilter === 'All' ||
          matchingSkills.some((sk) => sk.level === skillLevelFilter)
        );
      }
      const matchesLevel =
        skillLevelFilter === 'All' || s.skills.some((sk) => sk.level === skillLevelFilter);
      return matchesLevel && (matchesNonSkillQuery || matchingSkills.length > 0);
    });
  }, [students, studentSearch, skillLevelFilter, branchFilter]);

  const filteredEvents = useMemo(() => {
    const q = eventSearch.trim().toLowerCase();
    return events.filter((ev) => {
      const matchesCat = eventCategory === 'All' || ev.category === eventCategory;
      const matchesQuery =
        !q ||
        ev.title.toLowerCase().includes(q) ||
        ev.organizer.toLowerCase().includes(q) ||
        ev.tags.some((t) => t.toLowerCase().includes(q));
      return matchesCat && matchesQuery;
    });
  }, [events, eventCategory, eventSearch]);

  const activeCommunity = useMemo(
    () => communities.find((c) => c.id === selectedCommunityId) || communities[0],
    [communities, selectedCommunityId]
  );

  const userChats = useMemo(
    () => chats.filter((c) => c.ownerEmail === user.email),
    [chats, user.email]
  );

  const activeChat = useMemo(
    () => userChats.find((c) => c.id === activeChatId) || userChats[0] || null,
    [userChats, activeChatId]
  );

  // Handlers
  const handleLoadMoreStudents = async () => {
    const nextPage = discoverPage + 1;
    try {
      const more = (await discoverApi.list({
        q: studentSearch.trim(),
        level: skillLevelFilter,
        branch: branchFilter,
        page: nextPage,
        size: 50,
      })).map((st) => mapBackendStudent(st, user.email));
      setStudents((prev) => {
        const seen = new Set(prev.map((s) => s.id));
        return [...prev, ...more.filter((s) => !seen.has(s.id))];
      });
      setDiscoverPage(nextPage);
      setHasMoreStudents(more.length === 50);
    } catch (err) {
      showToast(err.message || 'Could not load more students');
    }
  };

  const handleLoadMoreEvents = async () => {
    const nextPage = eventsPage + 1;
    try {
      const more = (await eventsApi.list({
        category: eventCategory,
        q: eventSearch.trim(),
        page: nextPage,
        size: 50,
      })).map((ev) => mapBackendEvent(ev, user.email));
      setEvents((prev) => {
        const seen = new Set(prev.map((e) => e.id));
        return [...prev, ...more.filter((e) => !seen.has(e.id))];
      });
      setEventsPage(nextPage);
      setHasMoreEvents(more.length === 50);
    } catch (err) {
      showToast(err.message || 'Could not load more events');
    }
  };

  const handleConnectStudent = async (studentId) => {
    const target = students.find((st) => st.id === studentId);
    if (!target || target.connectedEmails.includes(user.email)) return;
    try {
      if (target.connectionStatus === 'PENDING_RECEIVED' && target.connectionId) {
        await discoverApi.accept(target.connectionId);
        showToast(`Connected with ${target.name}`);
      } else if (target.pendingEmails.includes(user.email)) {
        await discoverApi.disconnect(studentId);
        showToast(`Request to ${target.name} cancelled`);
      } else {
        await discoverApi.connect(studentId);
        showToast(`Connection request sent to ${target.name}`);
      }
      await loadDiscoverAndEvents(user.email);
    } catch (err) {
      showToast(err.message || 'Connection update failed');
    }
  };

  const handleDisconnectStudent = async (studentId, customMessage) => {
    const target = students.find((st) => st.id === studentId);
    if (!target) return;
    try {
      await discoverApi.disconnect(studentId);
      showToast(customMessage || `Disconnected from ${target.name}`);
      await loadDiscoverAndEvents(user.email);
    } catch (err) {
      showToast(err.message || 'Could not update connection');
    }
  };

  const handleStartMessage = (student) => {
    if (!student.connectedEmails.includes(user.email)) {
      showToast(`Connect with ${student.name} first to start a direct message`);
      return;
    }
    const chatKey = `direct-${student.id}`;
    const existing = chats.find((c) => c.id === chatKey);
    if (!existing) {
      const newChat = {
        id: chatKey,
        ownerEmail: user.email,
        type: 'Direct',
        targetId: Number(student.id),
        name: student.name,
        initials: student.initials,
        gradient: student.avatarGradient,
        subtitle: `${student.college} • ${student.branch}`,
        unread: 0,
        messages: [],
      };
      setChats((prev) => [newChat, ...prev]);
    }
    setActiveChatId(chatKey);
    setMobileChatListOpen(false);
    setSelectedStudentId(null);
    setActiveTab('messages');
  };

  const handleToggleRegisterEvent = async (eventId) => {
    const target = events.find((ev) => ev.id === eventId);
    if (!target) return;
    const isReg = target.registeredEmails.includes(user.email);
    try {
      const updated = isReg ? await eventsApi.unregister(eventId) : await eventsApi.register(eventId);
      setEvents((prev) => prev.map((ev) => (ev.id === eventId ? mapBackendEvent(updated, user.email) : ev)));
      showToast(!isReg ? `Registered for ${target.title}` : `Unregistered from ${target.title}`);
    } catch (err) {
      showToast(err.message || 'Could not update registration');
    }
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    if (!newEvent.title.trim() || !newEvent.date.trim()) return;
    try {
      const created = await eventsApi.create({
        title: newEvent.title.trim(),
        category: newEvent.category,
        organizer: newEvent.organizer.trim(),
        date: newEvent.date.trim(),
        mode: newEvent.mode.trim() || 'Online',
        prize: newEvent.prize.trim(),
        tags: newEvent.tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        description: newEvent.description.trim(),
      });
      setEvents((prev) => [mapBackendEvent(created, user.email), ...prev]);
      setNewEvent({ title: '', category: 'Hackathon', organizer: '', date: '', mode: 'Online', prize: '', tags: '', description: '' });
      setShowEventModal(false);
      showToast(`Published "${created.title}"`);
    } catch (err) {
      showToast(err.message || 'Could not publish event');
    }
  };

  const handleToggleApplyTeam = async (teamId) => {
    const target = teams.find((t) => t.id === teamId);
    if (!target || target.isOwner) return;
    const hasApp = target.membershipStatus === 'PENDING' || target.membershipStatus === 'ACCEPTED';
    try {
      const updated = hasApp ? await teamsApi.withdraw(teamId) : await teamsApi.apply(teamId);
      setTeams((prev) => prev.map((t) => (t.id === teamId ? mapBackendTeam(updated) : t)));
      showToast(!hasApp ? `Applied to join ${target.name}` : `Left / withdrew from ${target.name}`);
    } catch (err) {
      showToast(err.message || 'Could not update team application');
    }
  };

  const handleApproveApplicant = async (teamId, appId) => {
    try {
      const updated = await teamsApi.approve(teamId, appId);
      setTeams((prev) => prev.map((t) => (t.id === teamId ? mapBackendTeam(updated) : t)));
      showToast('Applicant approved and added to team');
    } catch (err) {
      showToast(err.message || 'Could not approve applicant');
    }
  };

  const handleRejectOrRemoveMember = async (teamId, appId, label) => {
    try {
      const updated = await teamsApi.rejectOrRemove(teamId, appId);
      setTeams((prev) => prev.map((t) => (t.id === teamId ? mapBackendTeam(updated) : t)));
      showToast(label);
    } catch (err) {
      showToast(err.message || 'Action failed');
    }
  };

   const openCreateTeamModal = () => {
    setEditingTeamId(null);
    setNewTeam({ name: '', event: '', maxMembers: 4, neededRoles: '', skillsRequired: '', description: '' });
    setShowTeamModal(true);
  };

  const openEditTeamModal = (team) => {
    setEditingTeamId(team.id);
    setNewTeam({
      name: team.name || '',
      event: team.event || '',
      maxMembers: team.maxMembers || 4,
      neededRoles: (team.neededRoles || []).join(', '),
      skillsRequired: (team.skillsRequired || []).join(', '),
      description: team.description || '',
    });
    setShowTeamModal(true);
  };

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    const name = newTeam.name.trim();
    const event = newTeam.event.trim();
    const maxMembers = Number(newTeam.maxMembers);
    const neededRoles = newTeam.neededRoles.split(',').map((r) => r.trim()).filter(Boolean);
    const skillsRequired = newTeam.skillsRequired.split(',').map((sk) => sk.trim()).filter(Boolean);
    const description = newTeam.description.trim();

    if (!name || !event || !description || neededRoles.length === 0 || skillsRequired.length === 0) {
      showToast('Please fill in all required team fields');
      return;
    }
    if (!maxMembers || maxMembers < 2 || maxMembers > 20) {
      showToast('Max members must be between 2 and 20');
      return;
    }

    const payload = { name, event, maxMembers, neededRoles, skillsRequired, description };

    try {
      if (editingTeamId) {
        const res = await fetch(`/api/teams/${editingTeamId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${getToken()}`,
          },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.message || errData.error || 'Could not update team');
        }
        const updated = await res.json();
        const mapped = mapBackendTeam(updated);
        setTeams((prev) => prev.map((t) => (t.id === mapped.id ? mapped : t)));
        setEditingTeamId(null);
        setNewTeam({ name: '', event: '', maxMembers: 4, neededRoles: '', skillsRequired: '', description: '' });
        setShowTeamModal(false);
        showToast(`Team "${updated.name}" updated`);
        return;
      }

      const created = await teamsApi.create(payload);
      setTeams((prev) => [mapBackendTeam(created), ...prev]);
      setNewTeam({ name: '', event: '', maxMembers: 4, neededRoles: '', skillsRequired: '', description: '' });
      setShowTeamModal(false);
      showToast(`Team "${created.name}" created`);
      const convList = (await messagesApi.conversations()).map((cv) => mapBackendConversation(cv, user.email));
      setChats((prev) => {
        const serverIds = new Set(convList.map((c) => c.id));
        const drafts = prev.filter((c) => c.type === 'Direct' && c.messages.length === 0 && !serverIds.has(c.id));
        return [...drafts, ...convList];
      });
    } catch (err) {
      showToast(err.message || (editingTeamId ? 'Could not update team' : 'Could not create team'));
    }
  };


  const handleToggleStarProject = async (projectId) => {
    const target = projects.find((p) => p.id === projectId);
    if (!target) return;
    const isStarred = target.starredEmails.includes(user.email);
    try {
      const updated = isStarred ? await projectsApi.unstar(projectId) : await projectsApi.star(projectId);
      setProjects((prev) => prev.map((p) => (p.id === projectId ? mapBackendProject(updated, user.email) : p)));
    } catch (err) {
      showToast(err.message || 'Could not update star');
    }
  };

  const handleToggleJoinProject = async (projectId) => {
    const target = projects.find((p) => p.id === projectId);
    if (!target) return;
    const isJoined = target.collaboratorEmails.includes(user.email);
    try {
      const updated = isJoined ? await projectsApi.leave(projectId) : await projectsApi.join(projectId);
      setProjects((prev) => prev.map((p) => (p.id === projectId ? mapBackendProject(updated, user.email) : p)));
      showToast(!isJoined ? `Joined "${target.title}" as collaborator` : `Left "${target.title}"`);
    } catch (err) {
      showToast(err.message || 'Could not update collaboration');
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!newProject.title.trim()) return;
    try {
      const created = await projectsApi.create({
        title: newProject.title.trim(),
        stage: newProject.stage,
        stack: newProject.stack.split(',').map((st) => st.trim()).filter(Boolean),
        description: newProject.description.trim(),
      });
      setProjects((prev) => [mapBackendProject(created, user.email), ...prev]);
      setNewProject({ title: '', stage: 'Idea / Recruiting', stack: '', description: '' });
      setShowProjectModal(false);
      showToast(`Published project "${created.title}"`);
    } catch (err) {
      showToast(err.message || 'Could not publish project');
    }
  };

  const handleAddProjectTask = async (e, projectId) => {
    e.preventDefault();
    const title = (taskInputs[projectId] || '').trim();
    if (!title) return;
    try {
      const updated = await projectsApi.addTask(projectId, { title });
      setProjects((prev) => prev.map((p) => (p.id === projectId ? mapBackendProject(updated, user.email) : p)));
      setTaskInputs((prev) => ({ ...prev, [projectId]: '' }));
    } catch (err) {
      showToast(err.message || 'Could not add task');
    }
  };

  const handleCycleTaskStatus = async (projectId, task) => {
    const next = task.status === 'TODO' ? 'IN_PROGRESS' : task.status === 'IN_PROGRESS' ? 'DONE' : 'TODO';
    try {
      const updated = await projectsApi.updateTaskStatus(projectId, task.id, next);
      setProjects((prev) => prev.map((p) => (p.id === projectId ? mapBackendProject(updated, user.email) : p)));
    } catch (err) {
      showToast(err.message || 'Could not update task');
    }
  };

  const handleDeleteProjectTask = async (projectId, taskId) => {
    try {
      const updated = await projectsApi.deleteTask(projectId, taskId);
      setProjects((prev) => prev.map((p) => (p.id === projectId ? mapBackendProject(updated, user.email) : p)));
    } catch (err) {
      showToast(err.message || 'Could not delete task');
    }
  };

  const handleToggleJoinCommunity = async (communityId) => {
    const target = communities.find((c) => c.id === communityId);
    if (!target) return;
    const isJoined = target.memberEmails.includes(user.email);
    try {
      const updated = isJoined ? await communitiesApi.leave(communityId) : await communitiesApi.join(communityId);
      setCommunities((prev) => prev.map((c) => (c.id === communityId ? mapBackendCommunity(updated, user.email) : c)));
      showToast(!isJoined ? `Joined ${target.name}` : `Left ${target.name}`);
    } catch (err) {
      showToast(err.message || 'Could not update membership');
    }
  };

  const handlePostCommunity = async (e) => {
    e.preventDefault();
    if (!communityPostInput.trim() || !activeCommunity) return;
    try {
      const updated = await communitiesApi.addPost(activeCommunity.id, communityPostInput.trim());
      setCommunities((prev) => prev.map((c) => (c.id === activeCommunity.id ? mapBackendCommunity(updated, user.email) : c)));
      setCommunityPostInput('');
      showToast('Posted to community');
    } catch (err) {
      showToast(err.message || 'Could not publish post');
    }
  };

  const handleDeleteCommunityPost = async (communityId, postId) => {
    try {
      const updated = await communitiesApi.deletePost(communityId, postId);
      setCommunities((prev) => prev.map((c) => (c.id === communityId ? mapBackendCommunity(updated, user.email) : c)));
      showToast('Post deleted');
    } catch (err) {
      showToast(err.message || 'Could not delete post');
    }
  };

  const handleCreateCommunity = async (e) => {
    e.preventDefault();
    if (!newCommunity.name.trim()) return;
    try {
      const created = await communitiesApi.create({
        name: newCommunity.name.trim(),
        category: newCommunity.category,
        description: newCommunity.description.trim(),
      });
      const mapped = mapBackendCommunity(created, user.email);
      setCommunities((prev) => [mapped, ...prev]);
      setSelectedCommunityId(mapped.id);
      setNewCommunity({ name: '', category: 'Engineering', description: '' });
      setShowCommunityModal(false);
      showToast(`Created community "${created.name}"`);
    } catch (err) {
      showToast(err.message || 'Could not create community');
    }
  };

  const handleSelectChat = (chatId) => {
    setActiveChatId(chatId);
    setMobileChatListOpen(false);
    setChats((prev) => prev.map((c) => (c.id === chatId ? { ...c, unread: 0 } : c)));
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageInput.trim() || !activeChat) return;
    const text = messageInput.trim();
    try {
      const saved = activeChat.type === 'Team'
        ? await messagesApi.sendTeam(activeChat.targetId, text)
        : await messagesApi.sendDirect(activeChat.targetId, text);
      const msg = {
        id: String(saved.id),
        sender: saved.sender,
        text: saved.text,
        time: new Date(saved.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isMe: true,
      };
      setChats((prev) =>
        prev.map((c) => (c.id === activeChat.id ? { ...c, messages: [...c.messages, msg] } : c))
      );
      setMessageInput('');
    } catch (err) {
      showToast(err.message || 'Could not send message');
    }
  };

  // Step 2: Real Auth handlers calling Spring Boot /api/auth/register & /api/auth/login
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    const cleanEmail = authForm.email.trim().toLowerCase();
    const cleanPassword = authForm.password;

    if (!cleanEmail || !cleanPassword) {
      setAuthError('Email and password are required.');
      return;
    }

    try {
      let resp;
      if (authMode === 'register') {
        resp = await authApi.register({
          fullName: authForm.name.trim(),
          email: cleanEmail,
          password: cleanPassword,
          college: authForm.college.trim(),
          branch: authForm.branch.trim(),
          academicYear: authForm.year.trim() || '1st Year',
        });
      } else {
        resp = await authApi.login({ email: cleanEmail, password: cleanPassword });
      }
      setToken(resp.token);
      const mapped = mapBackendProfile(resp.student);
      setUser(mapped);
      setIsAuthenticated(true);
      loadDiscoverAndEvents(mapped.email);
      setAuthForm({ name: '', email: '', password: '', college: '', branch: '', year: '2nd Year' });
      showToast(`Signed in as ${resp.student.fullName}`);
    } catch (err) {
      setAuthError(err.message || 'Authentication failed');
    }
  };

  const handleLogout = () => {
    clearSessionState();
    setAuthMode('login');
    setAuthError('');
    showToast('Signed out');
  };

  // Profile handlers
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const cleanName = profileForm.name.trim();
    if (!cleanName) {
      showToast('Name cannot be blank');
      return;
    }
    try {
      const updated = await profileApi.updateMe({
        fullName: cleanName,
        college: profileForm.college.trim() || user.college,
        branch: profileForm.branch.trim() || user.branch,
        academicYear: profileForm.year.trim() || user.year,
        bio: profileForm.bio.trim(),
      });
      setUser(mapBackendProfile(updated));
      setEditingBio(false);
      showToast('Profile saved to PostgreSQL');
    } catch (err) {
      showToast(err.message || 'Could not update profile');
    }
  };

  const handleAddSkill = async (e) => {
    e.preventDefault();
    const trimmed = newSkillName.trim();
    if (!trimmed) return;
    try {
      const updated = await profileApi.addSkill({ name: trimmed, level: newSkillLevel });
      setUser(mapBackendProfile(updated));
      setNewSkillName('');
      showToast(`Added ${trimmed} (${newSkillLevel})`);
    } catch (err) {
      showToast(err.message || 'Could not add skill');
    }
  };

  const handleUpdateSkillLevel = async (skillName, level) => {
    const target = user.skills.find((sk) => sk.name === skillName);
    if (!target?.id) return;
    try {
      const updated = await profileApi.updateSkillLevel(target.id, level);
      setUser(mapBackendProfile(updated));
    } catch (err) {
      showToast(err.message || 'Could not update skill level');
    }
  };

  const handleRemoveSkill = async (skillName) => {
    const target = user.skills.find((sk) => sk.name === skillName);
    if (!target?.id) return;
    try {
      const updated = await profileApi.deleteSkill(target.id);
      setUser(mapBackendProfile(updated));
    } catch (err) {
      showToast(err.message || 'Could not remove skill');
    }
  };

  const handleAddLanguage = async (e) => {
    e.preventDefault();
    const trimmed = newLangName.trim();
    if (!trimmed) return;
    try {
      const updated = await profileApi.addLanguage({ name: trimmed, level: newLangLevel });
      setUser(mapBackendProfile(updated));
      setNewLangName('');
      showToast(`Added language ${trimmed}`);
    } catch (err) {
      showToast(err.message || 'Could not add language');
    }
  };

  const handleRemoveLanguage = async (langName) => {
    const target = user.languages.find((l) => l.name === langName);
    if (!target?.id) return;
    try {
      const updated = await profileApi.deleteLanguage(target.id);
      setUser(mapBackendProfile(updated));
    } catch (err) {
      showToast(err.message || 'Could not remove language');
    }
  };

  const handleAddInterest = async (e) => {
    e.preventDefault();
    const trimmed = newInterest.trim();
    if (!trimmed) return;
    try {
      const updated = await profileApi.addInterest(trimmed);
      setUser(mapBackendProfile(updated));
      setNewInterest('');
      showToast(`Added interest ${trimmed}`);
    } catch (err) {
      showToast(err.message || 'Could not add interest');
    }
  };

  const handleRemoveInterest = async (interest) => {
    try {
      const updated = await profileApi.deleteInterest(interest);
      setUser(mapBackendProfile(updated));
    } catch (err) {
      showToast(err.message || 'Could not remove interest');
    }
  };

  const handleAddUserProject = async (e) => {
    e.preventDefault();
    if (!newUserProject.title.trim()) return;
    try {
      const updated = await profileApi.addProject({
        title: newUserProject.title.trim(),
        stack: newUserProject.stack.trim(),
        description: newUserProject.description.trim(),
      });
      setUser(mapBackendProfile(updated));
      setNewUserProject({ title: '', stack: '', description: '' });
      showToast('Project saved to your profile');
    } catch (err) {
      showToast(err.message || 'Could not add project');
    }
  };

  const handleRemoveUserProject = async (projectId) => {
    if (!projectId) return;
    try {
      const updated = await profileApi.deleteProject(projectId);
      setUser(mapBackendProfile(updated));
      showToast('Project removed from your profile');
    } catch (err) {
      showToast(err.message || 'Could not remove project');
    }
  };

  if (authLoading) {
    return (
      <div className={darkMode ? 'dark' : ''}>
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300 flex items-center justify-center text-sm font-medium">
          Checking session...
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className={darkMode ? 'dark' : ''}>
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex items-center justify-center p-4 font-sans">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-600 via-indigo-600 to-blue-600 flex items-center justify-center text-white shadow-md">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h1 className="text-lg font-bold bg-gradient-to-r from-purple-600 to-blue-600 dark:from-purple-400 dark:to-blue-400 bg-clip-text text-transparent">
                    SkillSphere
                  </h1>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Sign in to access your student workspace</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDarkMode((d) => !d)}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                aria-label="Toggle dark mode"
              >
                {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => { setAuthMode('login'); setAuthError(''); }}
                className={`py-1.5 rounded-lg text-xs font-semibold transition ${
                  authMode === 'login' ? 'bg-white dark:bg-slate-900 text-purple-600 shadow-sm' : 'text-slate-500'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => { setAuthMode('register'); setAuthError(''); }}
                className={`py-1.5 rounded-lg text-xs font-semibold transition ${
                  authMode === 'register' ? 'bg-white dark:bg-slate-900 text-purple-600 shadow-sm' : 'text-slate-500'
                }`}
              >
                Register
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-3">
              {authError && (
                <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
                  {authError}
                </div>
              )}

              {authMode === 'register' && (
                <input
                  required
                  type="text"
                  value={authForm.name}
                  onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                  placeholder="Full name"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              )}

              <input
                required
                type="email"
                value={authForm.email}
                onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                placeholder="College email (e.g., aarav.sharma@iiitl.ac.in)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />

                           <div className="relative">
                <input
                  required
                  type={showPassword ? 'text' : 'password'}
                  minLength={authMode === 'register' ? 6 : undefined}
                  maxLength={72}
                  value={authForm.password}
                  onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                  placeholder="Password (min 6 chars)"
                  className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>


              {authMode === 'register' && (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      required
                      type="text"
                      value={authForm.college}
                      onChange={(e) => setAuthForm({ ...authForm, college: e.target.value })}
                      placeholder="College"
                      className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                    />
                    <input
                      required
                      type="text"
                      value={authForm.branch}
                      onChange={(e) => setAuthForm({ ...authForm, branch: e.target.value })}
                      placeholder="Branch (e.g., CSE)"
                      className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                    />
                  </div>
                  <select
                    value={authForm.year}
                    onChange={(e) => setAuthForm({ ...authForm, year: e.target.value })}
                    aria-label="Academic Year"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  >
                    <option value="1st Year">1st Year</option>
                    <option value="2nd Year">2nd Year</option>
                    <option value="3rd Year">3rd Year</option>
                    <option value="4th Year">4th Year</option>
                    <option value="Postgraduate">Postgraduate</option>
                  </select>
                </>
              )}

              {authMode === 'login' && (
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Connected to Spring Boot <span className="font-mono">/api/auth/login</span> &amp; <span className="font-mono">/api/auth/register</span>.
                </p>
              )}

              <button type="submit" className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white text-sm font-semibold hover:opacity-95">
                {authMode === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-200 font-sans">
        {/* Top Navbar */}
        <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-slate-800 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Toggle navigation"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('discover')}
                className="flex items-center gap-2.5 text-left"
              >
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-600 via-indigo-600 to-blue-600 flex items-center justify-center text-white shadow-md shadow-purple-500/20">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-lg font-bold tracking-tight bg-gradient-to-r from-purple-600 to-blue-600 dark:from-purple-400 dark:to-blue-400 bg-clip-text text-transparent">
                    SkillSphere
                  </span>
                  <span className="hidden sm:block text-[11px] text-slate-500 dark:text-slate-400 -mt-1">
                    Student Network & Collaboration
                  </span>
                </div>
              </button>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => setDarkMode((d) => !d)}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-purple-400 dark:hover:border-purple-500 transition"
                aria-label="Toggle dark mode"
                title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
              </button>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotificationsOpen((v) => !v)}
                  className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-purple-400 transition relative"
                  aria-label="Notifications"
                >
                  <Bell className="w-4 h-4" />
                  {(students.some((st) => st.connectionStatus === 'PENDING_RECEIVED') ||
                    teams.some((t) => t.isOwner && t.pendingApplicants?.length > 0)) && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-purple-600" />
                  )}
                </button>
                {notificationsOpen && (
                  <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl p-3 z-40">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Activity</span>
                      <button
                        type="button"
                        onClick={() => setNotificationsOpen(false)}
                        className="text-xs text-purple-600 dark:text-purple-400 hover:underline"
                      >
                        Close
                      </button>
                    </div>
                    <div className="space-y-2 text-xs">
                      {students
                        .filter((st) => st.connectionStatus === 'PENDING_RECEIVED')
                        .map((st) => (
                          <div key={`notif-conn-${st.id}`} className="p-2.5 rounded-xl bg-purple-50/70 dark:bg-purple-950/40">
                            <p className="font-medium">{st.name} sent a connection request</p>
                            <p className="text-slate-500 dark:text-slate-400 mt-0.5">{st.college}</p>
                          </div>
                        ))}
                      {teams
                        .filter((t) => t.isOwner && t.pendingApplicants?.length > 0)
                        .map((t) => (
                          <div key={`notif-team-${t.id}`} className="p-2.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/40">
                            <p className="font-medium">{t.pendingApplicants.length} pending applicant(s) for {t.name}</p>
                            <p className="text-slate-500 dark:text-slate-400 mt-0.5">Review in Team Formation</p>
                          </div>
                        ))}
                      {students.filter((st) => st.connectionStatus === 'PENDING_RECEIVED').length === 0 &&
                        teams.filter((t) => t.isOwner && t.pendingApplicants?.length > 0).length === 0 && (
                          <p className="text-slate-500 dark:text-slate-400 py-2 text-center">No new notifications</p>
                        )}
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setActiveTab('profile')}
                className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full border border-slate-200 dark:border-slate-700 hover:border-purple-400 transition"
              >
                <div className={`w-7 h-7 rounded-full bg-gradient-to-br ${user.avatarGradient} text-white text-xs font-bold flex items-center justify-center`}>
                  {user.initials}
                </div>
                <span className="hidden sm:inline text-sm font-medium">{user.name.split(' ')[0]}</span>
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-rose-400 hover:text-rose-600 transition"
                aria-label="Sign out"
                title="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 z-40 flex">
            <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
            <aside className="relative w-64 max-w-[80vw] bg-white dark:bg-slate-900 h-full p-4 shadow-2xl flex flex-col gap-1 z-50">
              <div className="flex items-center justify-between mb-4 px-2">
                <span className="font-bold text-purple-600 dark:text-purple-400">Navigation</span>
                <button type="button" onClick={() => setMobileMenuOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                  <X className="w-4 h-4" />
                </button>
              </div>
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                      active
                        ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-md shadow-purple-500/20'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </span>
                    {item.badge > 0 && (
                      <span className={`px-2 py-0.5 text-xs rounded-full ${active ? 'bg-white/20 text-white' : 'bg-purple-100 text-purple-700 dark:bg-purple-900/60 dark:text-purple-300'}`}>
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </aside>
          </div>
        )}

        {/* Main Layout */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex gap-6">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:flex flex-col w-60 shrink-0 gap-4">
            <nav className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-2.5 space-y-1 shadow-sm">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                      active
                        ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-md shadow-purple-500/20'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </span>
                    {item.badge > 0 && (
                      <span className={`px-2 py-0.5 text-xs rounded-full ${active ? 'bg-white/20 text-white' : 'bg-purple-100 text-purple-700 dark:bg-purple-900/60 dark:text-purple-300'}`}>
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Quick Stats Card */}
            <div className="rounded-2xl bg-gradient-to-br from-purple-600 via-indigo-600 to-blue-600 p-4 text-white shadow-lg shadow-indigo-500/20">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-purple-100">
                <Award className="w-4 h-4" /> Your Network
              </div>
              <div className="grid grid-cols-2 gap-3 mt-3">
                <div className="bg-white/15 rounded-xl p-2.5 backdrop-blur-sm">
                  <div className="text-xl font-bold">{students.filter((s) => s.connectedEmails.includes(user.email)).length}</div>
                  <div className="text-[11px] text-purple-100">Connections</div>
                </div>
                <div className="bg-white/15 rounded-xl p-2.5 backdrop-blur-sm">
                  <div className="text-xl font-bold">{user.skills.length}</div>
                  <div className="text-[11px] text-purple-100">Skills Listed</div>
                </div>
                <div className="bg-white/15 rounded-xl p-2.5 backdrop-blur-sm">
                  <div className="text-xl font-bold">{events.filter((e) => e.registeredEmails.includes(user.email)).length}</div>
                  <div className="text-[11px] text-purple-100">Events Joined</div>
                </div>
                <div className="bg-white/15 rounded-xl p-2.5 backdrop-blur-sm">
                  <div className="text-xl font-bold">{communities.filter((c) => c.memberEmails.includes(user.email)).length}</div>
                  <div className="text-[11px] text-purple-100">Communities</div>
                </div>
              </div>
            </div>
          </aside>

          {/* Main Content Area */}
          <main className="flex-1 min-w-0">
            {/* 1. DISCOVER STUDENTS */}
            {activeTab === 'discover' && (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h1 className="text-2xl font-bold tracking-tight">Discover Students</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Find peers with similar or complementary skills, languages, and interests.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('profile')}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:opacity-95 shadow-sm self-start"
                  >
                    <Edit3 className="w-4 h-4" /> Update My Skills
                  </button>
                </div>

                {/* Search & Filters */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 flex flex-col md:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={studentSearch}
                      onChange={(e) => setStudentSearch(e.target.value)}
                      placeholder="Search by name, skill (React, Java), language, or college..."
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <select
                      value={skillLevelFilter}
                      onChange={(e) => setSkillLevelFilter(e.target.value)}
                      aria-label="Filter by skill level"
                      className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="All">All Skill Levels</option>
                      {SKILL_LEVELS.map((lvl) => (
                        <option key={lvl} value={lvl}>{lvl}</option>
                      ))}
                    </select>
                    <select
                      value={branchFilter}
                      onChange={(e) => setBranchFilter(e.target.value)}
                      aria-label="Filter by branch"
                      className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      {branches.map((b) => (
                        <option key={b} value={b}>{b === 'All' ? 'All Branches' : b}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Student Cards Grid */}
                {filteredStudents.length === 0 ? (
                  <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center">
                    <Filter className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                    <p className="font-medium">No matching students found</p>
                    <p className="text-sm text-slate-500 mt-1">Try clearing one of your search filters.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredStudents.map((student) => (
                      <div
                        key={student.id}
                        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 hover:border-purple-300 dark:hover:border-purple-700 transition shadow-sm flex flex-col justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${student.avatarGradient} text-white font-bold flex items-center justify-center shrink-0 shadow-sm`}>
                                {student.initials}
                              </div>
                              <div>
                                <button
                                  type="button"
                                  onClick={() => setSelectedStudentId(student.id)}
                                  className="font-semibold text-base hover:text-purple-600 dark:hover:text-purple-400 text-left"
                                >
                                  {student.name}
                                </button>
                                <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                                  <GraduationCap className="w-3.5 h-3.5" />
                                  {student.college} • {student.year}
                                </p>
                                <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">{student.branch}</p>
                              </div>
                            </div>
                          </div>

                          <p className="text-sm text-slate-600 dark:text-slate-300 mt-3 line-clamp-2">{student.bio}</p>

                          {/* Skills with proficiency badges */}
                          <div className="mt-3.5">
                            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                              Skills & Proficiency
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {student.skills.map((sk) => (
                                <span
                                  key={sk.id ?? sk.name}
                                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border ${LEVEL_STYLES[sk.level]?.badge}`}
                                >
                                  <span>{sk.name}</span>
                                  <span className="opacity-70 text-[10px]">• {sk.level}</span>
                                </span>
                              ))}
                            </div>
                          </div>

                          {/* Languages */}
                          <div className="mt-3 flex items-center flex-wrap gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <Languages className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                            {student.languages.map((l) => (
                              <span key={l.id ?? l.name} className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                                {l.name} ({l.level})
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                          {student.connectedEmails.includes(user.email) ? (
                            <button
                              type="button"
                              onClick={() => handleDisconnectStudent(student.id)}
                              title="Click to disconnect"
                              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 dark:hover:bg-rose-950/50 dark:hover:text-rose-300 transition"
                            >
                              <CheckCircle2 className="w-4 h-4" /> Connected
                            </button>
                          ) : student.connectionStatus === 'PENDING_RECEIVED' ? (
                            <div className="flex-1 flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleConnectStudent(student.id)}
                                className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:opacity-95 transition"
                              >
                                <Check className="w-3.5 h-3.5" /> Accept
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDisconnectStudent(student.id, `Declined request from ${student.name}`)}
                                className="px-2.5 py-2 rounded-xl text-xs font-semibold border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                              >
                                Decline
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleConnectStudent(student.id)}
                              className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                                student.pendingEmails.includes(user.email)
                                  ? 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                                  : 'bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:opacity-95'
                              }`}
                            >
                              {student.pendingEmails.includes(user.email) ? <Clock className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
                              {student.pendingEmails.includes(user.email) ? 'Request Sent' : 'Connect'}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleStartMessage(student)}
                            className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5"
                          >
                            <MessageSquare className="w-3.5 h-3.5" /> Message
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedStudentId(student.id)}
                            className="px-3 py-2 rounded-xl text-xs font-semibold text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/40"
                          >
                            View
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {hasMoreStudents && (
                  <div className="flex justify-center pt-2">
                    <button
                      type="button"
                      onClick={handleLoadMoreStudents}
                      className="px-5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold hover:border-purple-400 transition"
                    >
                      Load More Students
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* 2. ONLINE EVENTS */}
            {activeTab === 'events' && (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h1 className="text-2xl font-bold tracking-tight">Online Events</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Participate in or organise online hackathons, CodeFests, competitions, and workshops.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowEventModal(true)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:opacity-95 shadow-sm self-start"
                  >
                    <Plus className="w-4 h-4" /> Organise Event
                  </button>
                </div>

                {/* Category pills + Search */}
                <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
                  <div className="flex flex-wrap gap-2">
                    {EVENT_CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setEventCategory(cat)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                          eventCategory === cat
                            ? 'bg-purple-600 text-white shadow-sm'
                            : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-purple-400'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                  <div className="relative md:w-64">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={eventSearch}
                      onChange={(e) => setEventSearch(e.target.value)}
                      placeholder="Search events..."
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                </div>

                {filteredEvents.length === 0 ? (
                  <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center">
                    <Calendar className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                    <p className="font-medium">No online events yet</p>
                    <p className="text-sm text-slate-500 mt-1">Click Organise Event to publish the first hackathon or workshop.</p>
                  </div>
                ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredEvents.map((ev) => (
                    <div
                      key={ev.id}
                      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 flex flex-col justify-between gap-4 hover:border-blue-300 dark:hover:border-blue-700 transition"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                            {ev.category}
                          </span>
                          <span className="text-xs font-medium text-purple-600 dark:text-purple-400">{ev.prize}</span>
                        </div>
                        <h2 className="text-lg font-bold mt-2.5">{ev.title}</h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Hosted by {ev.organizer}</p>
                        <p className="text-sm text-slate-600 dark:text-slate-300 mt-2.5">{ev.description}</p>

                        <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-500 dark:text-slate-400">
                          <span className="inline-flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-blue-500" /> {ev.date}</span>
                          <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-purple-500" /> {ev.mode}</span>
                          <span className="inline-flex items-center gap-1"><Users className="w-3.5 h-3.5 text-indigo-500" /> {ev.participants} registered</span>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {ev.tags.map((tag) => (
                            <span key={tag} className="px-2 py-0.5 rounded-md text-[11px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                              #{tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                        <button
                          type="button"
                          onClick={() => handleToggleRegisterEvent(ev.id)}
                          className={`flex-1 py-2 rounded-xl text-xs font-semibold transition inline-flex items-center justify-center gap-1.5 ${
                            ev.registeredEmails.includes(user.email)
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                              : 'bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:opacity-95'
                          }`}
                        >
                          {ev.registeredEmails.includes(user.email) && <Check className="w-4 h-4" />}
                          {ev.registeredEmails.includes(user.email) ? 'Registered' : 'Register Now'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveTab('teams')}
                          className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          Find Team
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                )}
                   {hasMoreEvents && (
                  <div className="flex justify-center pt-2">
                    <button
                      type="button"
                      onClick={handleLoadMoreEvents}
                      className="px-5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold hover:border-blue-400 transition"
                    >
                      Load More Events
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* 3. TEAM FORMATION */}
            {activeTab === 'teams' && (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h1 className="text-2xl font-bold tracking-tight">Team Formation</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Recruit teammates or join open hackathon and semester project squads.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={openCreateTeamModal}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:opacity-95 shadow-sm self-start"
                  >
                    <Plus className="w-4 h-4" /> Create Team
                  </button>
                </div>

                {teams.length === 0 ? (
                  <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center">
                    <Users className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                    <p className="font-medium">No teams created yet</p>
                    <p className="text-sm text-slate-500 mt-1">Click Create Team to start recruiting teammates.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {teams.map((team) => (
                      <div
                        key={team.id}
                        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 flex flex-col justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <h2 className="text-lg font-bold">{team.name}</h2>
                            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300">
                              {team.membersCount}/{team.maxMembers} Members
                            </span>
                          </div>
                          <p className="text-xs text-blue-600 dark:text-blue-400 font-medium mt-1">{team.event}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            Lead: {team.lead} • {team.college}
                          </p>
                          <p className="text-sm text-slate-600 dark:text-slate-300 mt-3">{team.description}</p>

                          <div className="mt-3">
                            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">Open Roles</div>
                            <div className="flex flex-wrap gap-1.5">
                              {team.neededRoles.map((role) => (
                                <span key={role} className="px-2.5 py-1 rounded-lg text-xs bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300 font-medium">
                                  {role}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {team.skillsRequired.map((sk) => (
                              <span key={sk} className="px-2 py-0.5 rounded-md text-[11px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                                {sk}
                              </span>
                            ))}
                          </div>
                        </div>

                        {team.isOwner ? (
                          <div className="space-y-2">
                           <div className="flex items-center gap-2">
                            <div className="flex-1 py-2.5 rounded-xl text-xs font-semibold bg-purple-50 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300 border border-purple-200 dark:border-purple-800 inline-flex items-center justify-center gap-1.5">
                               <Award className="w-4 h-4" /> Your Team (Lead)
                            </div>
                            <button
                               type="button"
                               onClick={() => openEditTeamModal(team)}
                               className="px-3.5 py-2.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-blue-400 text-slate-700 dark:text-slate-200 transition shrink-0"
                            >
                              Edit
                            </button>
                          </div>


                            {team.pendingApplicants?.length > 0 && (
                              <div className="space-y-1.5 pt-1">
                                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Pending Requests</div>
                                {team.pendingApplicants.map((appItem) => (
                                  <div key={appItem.id} className="flex items-center justify-between gap-2 text-xs bg-slate-50 dark:bg-slate-800/70 px-2.5 py-1.5 rounded-lg">
                                    <button
                                      type="button"
                                      onClick={() => handleViewStudentProfile(appItem.studentId)}
                                      className="truncate font-medium text-blue-600 dark:text-blue-400 hover:underline text-left"
                                      title="Click to view profile"
                                    >
                                      {appItem.studentName}
                                    </button>
                                    <div className="flex items-center gap-1 shrink-0">
                                      <button
                                        type="button"
                                        onClick={() => handleApproveApplicant(team.id, appItem.id)}
                                        className="px-2 py-0.5 rounded-md bg-emerald-600 text-white font-semibold hover:bg-emerald-700"
                                      >
                                        Approve
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleRejectOrRemoveMember(team.id, appItem.id, 'Applicant rejected')}
                                        className="px-2 py-0.5 rounded-md bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 font-semibold hover:bg-rose-200"
                                      >
                                        Reject
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}

                            <div className="space-y-1.5 pt-1">
                              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                Team Members ({team.membersCount}/{team.maxMembers})
                              </div>
                              <div className="flex items-center justify-between gap-2 text-xs bg-slate-50 dark:bg-slate-800/70 px-2.5 py-1.5 rounded-lg">
                                <span className="truncate font-medium">{team.lead} (Lead)</span>
                              </div>
                              {team.acceptedMembers?.map((mem) => (
                                <div key={mem.id} className="flex items-center justify-between gap-2 text-xs bg-slate-50 dark:bg-slate-800/70 px-2.5 py-1.5 rounded-lg">
                                  <button
                                    type="button"
                                    onClick={() => handleViewStudentProfile(mem.studentId)}
                                    className="truncate font-medium text-blue-600 dark:text-blue-400 hover:underline text-left"
                                    title="Click to view profile"
                                  >
                                    {mem.studentName}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleRejectOrRemoveMember(team.id, mem.id, 'Member removed from team')}
                                    className="px-2 py-0.5 rounded-md text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 font-semibold shrink-0"
                                  >
                                    Remove
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={team.membershipStatus === 'NONE' && team.membersCount >= team.maxMembers}
                            onClick={() => handleToggleApplyTeam(team.id)}
                            className={`w-full py-2.5 rounded-xl text-xs font-semibold transition inline-flex items-center justify-center gap-1.5 disabled:opacity-50 ${
                              team.membershipStatus === 'ACCEPTED' || team.membershipStatus === 'PENDING'
                                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                                : 'bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:opacity-95'
                            }`}
                          >
                            {team.membershipStatus === 'ACCEPTED' || team.membershipStatus === 'PENDING' ? <Check className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
                            {team.membershipStatus === 'ACCEPTED'
                              ? 'Member (Leave)'
                              : team.membershipStatus === 'PENDING'
                              ? 'Pending Approval'
                              : team.membersCount >= team.maxMembers
                              ? 'Team Full'
                              : 'Apply to Join'}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}



            {/* 4. PROJECT COLLABORATION */}
            {activeTab === 'projects' && (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h1 className="text-2xl font-bold tracking-tight">Project Collaboration</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Publish ideas, star promising builds, and collaborate with student developers.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowProjectModal(true)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:opacity-95 shadow-sm self-start"
                  >
                    <Plus className="w-4 h-4" /> Publish Idea
                  </button>
                </div>

                {projects.length === 0 ? (
                  <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center">
                    <FolderGit2 className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                    <p className="font-medium">No project ideas published yet</p>
                    <p className="text-sm text-slate-500 mt-1">Click Publish Idea to share your first project.</p>
                  </div>
                ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {projects.map((proj) => (
                    <div
                      key={proj.id}
                      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 flex flex-col justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300">
                            {proj.stage}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleToggleStarProject(proj.id)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border transition ${
                              proj.starredEmails.includes(user.email)
                                ? 'bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-300'
                                : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:border-amber-300'
                            }`}
                          >
                            <Star className={`w-3.5 h-3.5 ${proj.starredEmails.includes(user.email) ? 'fill-current' : ''}`} />
                            {proj.stars}
                          </button>
                        </div>
                        <h2 className="text-lg font-bold mt-2.5">{proj.title}</h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          By {proj.author} • {proj.collaborators} collaborators
                        </p>
                        <p className="text-sm text-slate-600 dark:text-slate-300 mt-2.5">{proj.description}</p>
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {proj.stack.map((tech) => (
                            <span key={tech} className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300">
                              {tech}
                            </span>
                          ))}
                        </div>

                        {/* Project Task Board */}
                        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                            Task Board ({proj.tasks?.length || 0})
                          </div>
                          {proj.tasks?.length > 0 && (
                            <div className="space-y-1.5">
                              {proj.tasks.map((task) => (
                                <div key={task.id} className="flex items-center justify-between gap-2 text-xs bg-slate-50 dark:bg-slate-800/60 px-2.5 py-1.5 rounded-lg">
                                  <span className={`truncate ${task.status === 'DONE' ? 'line-through text-slate-400' : ''}`}>
                                    {task.title}
                                  </span>
                                  <div className="flex items-center gap-1 shrink-0">
                                    <button
                                      type="button"
                                      disabled={!proj.collaboratorEmails.includes(user.email)}
                                      onClick={() => handleCycleTaskStatus(proj.id, task)}
                                      className={`px-2 py-0.5 rounded-md text-[10px] font-semibold disabled:opacity-60 ${
                                        task.status === 'DONE'
                                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                                          : task.status === 'IN_PROGRESS'
                                          ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                                          : 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200'
                                      }`}
                                    >
                                      {task.status.replace('_', ' ')}
                                    </button>
                                    {proj.isOwner && (
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteProjectTask(proj.id, task.id)}
                                        aria-label={`Delete task ${task.title}`}
                                        className="text-slate-400 hover:text-rose-500"
                                      >
                                        <Trash2 className="w-3 h-3" />
                                      </button>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                          {proj.collaboratorEmails.includes(user.email) && (
                            <form onSubmit={(e) => handleAddProjectTask(e, proj.id)} className="flex gap-1.5">
                              <input
                                type="text"
                                value={taskInputs[proj.id] || ''}
                                onChange={(e) => setTaskInputs((prev) => ({ ...prev, [proj.id]: e.target.value }))}
                                placeholder="Add a project task..."
                                className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                              />
                              <button type="submit" className="px-2.5 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold">
                                Add
                              </button>
                            </form>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleToggleJoinProject(proj.id)}
                        className={`w-full py-2.5 rounded-xl text-xs font-semibold transition inline-flex items-center justify-center gap-1.5 ${
                          proj.collaboratorEmails.includes(user.email)
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                            : 'bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:opacity-95'
                        }`}
                      >
                        {proj.collaboratorEmails.includes(user.email) ? <Check className="w-4 h-4" /> : <Code2 className="w-4 h-4" />}
                        {proj.collaboratorEmails.includes(user.email) ? 'Collaborating' : 'Join Project'}
                      </button>
                    </div>
                  ))}
                </div>
                )}
              </div>
            )}

            {/* 5. COMMUNITIES */}
            {activeTab === 'communities' && (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h1 className="text-2xl font-bold tracking-tight">Communities</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Join interest-based hubs, ask questions, and share opportunities.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowCommunityModal(true)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:opacity-95 shadow-sm self-start"
                  >
                    <Plus className="w-4 h-4" /> Create Community
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  {/* Community List */}
                  <div className="lg:col-span-5 space-y-3">
                    {communities.map((comm) => (
                      <div
                        key={comm.id}
                        onClick={() => setSelectedCommunityId(comm.id)}
                        className={`cursor-pointer rounded-2xl border p-4 transition ${
                          activeCommunity?.id === comm.id
                            ? 'bg-purple-50/70 dark:bg-purple-950/30 border-purple-400 dark:border-purple-600'
                            : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 hover:border-purple-300'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-1.5">
                              <Hash className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                              <h3 className="font-bold text-sm">{comm.name}</h3>
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                              {comm.category} • {comm.members.toLocaleString()} members
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleJoinCommunity(comm.id);
                            }}
                            className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                              comm.memberEmails.includes(user.email)
                                ? 'bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                                : 'bg-purple-600 text-white hover:bg-purple-700'
                            }`}
                          >
                            {comm.memberEmails.includes(user.email) ? 'Joined' : 'Join'}
                          </button>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-2">{comm.description}</p>
                      </div>
                    ))}
                  </div>

                  {/* Community Feed */}
                  {activeCommunity && (
                    <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 flex flex-col gap-4">
                      <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
                        <h2 className="text-lg font-bold">{activeCommunity.name}</h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{activeCommunity.description}</p>
                      </div>

                      <form onSubmit={handlePostCommunity} className="flex gap-2">
                        <input
                          type="text"
                          disabled={!activeCommunity.memberEmails.includes(user.email)}
                          value={communityPostInput}
                          onChange={(e) => setCommunityPostInput(e.target.value)}
                          placeholder={
                            activeCommunity.memberEmails.includes(user.email)
                              ? `Share an update or question in ${activeCommunity.name}...`
                              : `Join ${activeCommunity.name} to post...`
                          }
                          className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-60"
                        />
                        <button
                          type="submit"
                          disabled={!activeCommunity.memberEmails.includes(user.email)}
                          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white text-sm font-semibold hover:opacity-95 disabled:opacity-50"
                        >
                          Post
                        </button>
                      </form>

                      <div className="space-y-3">
                        {activeCommunity.posts.map((post) => (
                          <div key={post.id} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className="font-semibold text-purple-700 dark:text-purple-300">{post.author}</span>
                              <div className="flex items-center gap-2">
                                <span className="text-slate-400">{post.time}</span>
                                {post.canDelete && (
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteCommunityPost(activeCommunity.id, post.id)}
                                    aria-label="Delete post"
                                    className="text-slate-400 hover:text-rose-500"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>
                            <p className="text-sm text-slate-700 dark:text-slate-200 mt-1.5">{post.content}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 6. MESSAGING */}
            {activeTab === 'messages' && (
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden grid grid-cols-1 md:grid-cols-12 h-[600px]">
                {/* Conversation List */}
                <div
                  className={`${
                    mobileChatListOpen ? 'flex' : 'hidden md:flex'
                  } md:col-span-4 border-r border-slate-200 dark:border-slate-800 flex-col`}
                >
                  <div className="p-4 border-b border-slate-200 dark:border-slate-800">
                    <h1 className="font-bold text-base">Messages</h1>
                    <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">Direct & Team chats <span className={`inline-block w-2 h-2 rounded-full ${wsConnected ? 'bg-emerald-500' : 'bg-slate-400'}`} title={wsConnected ? 'Live WebSocket connected' : 'Polling fallback'} /></p>
                  </div>
                  <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                    {userChats.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                        No conversations yet. Go to Discover to message a student.
                      </div>
                    ) : userChats.map((chat) => (
                      <button
                        key={chat.id}
                        type="button"
                        onClick={() => handleSelectChat(chat.id)}
                        className={`w-full p-3.5 flex items-center gap-3 text-left transition ${
                          activeChat?.id === chat.id
                            ? 'bg-purple-50 dark:bg-purple-950/40'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                        }`}
                      >
                        <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${chat.gradient} text-white text-xs font-bold flex items-center justify-center shrink-0`}>
                          {chat.initials}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-sm truncate">{chat.name}</span>
                            {chat.unread > 0 && (
                              <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-purple-600 text-white">
                                {chat.unread}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {chat.messages[chat.messages.length - 1]?.text}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Chat Thread */}
                <div
                  className={`${
                    mobileChatListOpen ? 'hidden md:flex' : 'flex'
                  } md:col-span-8 flex-col h-full`}
                >
                  {activeChat && (
                    <>
                      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setMobileChatListOpen(true)}
                          className="md:hidden p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                          aria-label="Back to conversations"
                        >
                          <ArrowLeft className="w-4 h-4" />
                        </button>
                        <div className={`w-9 h-9 rounded-full bg-gradient-to-br ${activeChat.gradient} text-white text-xs font-bold flex items-center justify-center`}>
                          {activeChat.initials}
                        </div>
                        <div>
                          <div className="font-semibold text-sm flex items-center gap-2">
                            {activeChat.name}
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                              {activeChat.type}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{activeChat.subtitle}</p>
                        </div>
                      </div>

                      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/50 dark:bg-slate-950/30">
                        {activeChat.messages.map((m) => (
                          <div key={m.id} className={`flex flex-col ${m.isMe ? 'items-end' : 'items-start'}`}>
                            <div
                              className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm ${
                                m.isMe
                                  ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-br-sm'
                                  : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-bl-sm'
                              }`}
                            >
                              {!m.isMe && activeChat.type === 'Team' && (
                                <div className="text-[11px] font-semibold text-purple-600 dark:text-purple-400 mb-0.5">
                                  {m.sender}
                                </div>
                              )}
                              {m.text}
                            </div>
                            <span className="text-[10px] text-slate-400 mt-1 px-1">{m.time}</span>
                          </div>
                        ))}
                      </div>

                      <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-200 dark:border-slate-800 flex gap-2">
                        <input
                          type="text"
                          value={messageInput}
                          onChange={(e) => setMessageInput(e.target.value)}
                          placeholder={`Message ${activeChat.name}...`}
                          className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                        />
                        <button
                          type="submit"
                          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:opacity-95 inline-flex items-center gap-1.5 text-sm font-semibold"
                        >
                          <Send className="w-4 h-4" /> Send
                        </button>
                      </form>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* 7. STUDENT PROFILE */}
            {activeTab === 'profile' && (
              <div className="space-y-5">
                {/* Header Banner */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden">
                  <div className="h-28 bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600" />
                  <div className="px-6 pb-6">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-10">
                      <div className="flex items-end gap-4">
                        <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${user.avatarGradient} border-4 border-white dark:border-slate-900 text-white text-2xl font-bold flex items-center justify-center shadow-lg`}>
                          {user.initials}
                        </div>
                        <div className="pb-1">
                          <h1 className="text-xl font-bold">{user.name}</h1>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {user.college} • {user.branch} ({user.year})
                          </p>
                          <p className="text-[11px] text-purple-600 dark:text-purple-400 inline-flex items-center gap-1 mt-0.5">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            Signed in via JWT • {user.email}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileForm({
                            name: user.name,
                            college: user.college,
                            branch: user.branch,
                            year: user.year,
                            bio: user.bio,
                          });
                          setEditingBio((v) => !v);
                        }}
                        className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 self-start sm:self-auto"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> {editingBio ? 'Cancel' : 'Edit Profile'}
                      </button>
                    </div>

                    {editingBio ? (
                      <form onSubmit={handleSaveProfile} className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          required
                          type="text"
                          value={profileForm.name}
                          onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                          placeholder="Full Name"
                          className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                        />
                        <input
                          type="text"
                          value={profileForm.college}
                          onChange={(e) => setProfileForm({ ...profileForm, college: e.target.value })}
                          placeholder="College"
                          className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                        />
                        <input
                          type="text"
                          value={profileForm.branch}
                          onChange={(e) => setProfileForm({ ...profileForm, branch: e.target.value })}
                          placeholder="Branch"
                          className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                        />
                        <input
                          type="text"
                          value={profileForm.year}
                          onChange={(e) => setProfileForm({ ...profileForm, year: e.target.value })}
                          placeholder="Year (e.g., 3rd Year)"
                          className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                        />
                        <textarea
                          rows={2}
                          value={profileForm.bio}
                          onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                          placeholder="Short bio"
                          className="sm:col-span-2 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                        />
                        <div className="sm:col-span-2 flex justify-end">
                          <button
                            type="submit"
                            className="px-5 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white text-sm font-semibold"
                          >
                            Save Changes
                          </button>
                        </div>
                      </form>
                    ) : (
                      <p className="text-sm text-slate-600 dark:text-slate-300 mt-4">{user.bio}</p>
                    )}
                  </div>
                </div>

                {/* Skills with 5 Proficiency Levels */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-4">
                  <div>
                    <h2 className="text-base font-bold flex items-center gap-2">
                      <Code2 className="w-4 h-4 text-purple-600" /> Skills & 5-Level Proficiency
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Exploring → Beginner → Intermediate → Advanced → Expert
                    </p>
                  </div>

                  <form onSubmit={handleAddSkill} className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={newSkillName}
                      onChange={(e) => setNewSkillName(e.target.value)}
                      placeholder="Add a skill (e.g., TypeScript, Spring Security)"
                      className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                    />
                    <select
                      value={newSkillLevel}
                      onChange={(e) => setNewSkillLevel(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                    >
                      {SKILL_LEVELS.map((lvl) => (
                        <option key={lvl} value={lvl}>{lvl}</option>
                      ))}
                    </select>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white text-sm font-semibold"
                    >
                      Add Skill
                    </button>
                  </form>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {user.skills.map((sk) => (
                      <div key={sk.id ?? sk.name} className="p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-sm">{sk.name}</span>
                          <div className="flex items-center gap-1.5">
                            <select
                              value={sk.level}
                              onChange={(e) => handleUpdateSkillLevel(sk.name, e.target.value)}
                              aria-label={`Proficiency for ${sk.name}`}
                              className="text-xs px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                            >
                              {SKILL_LEVELS.map((lvl) => (
                                <option key={lvl} value={lvl}>{lvl}</option>
                              ))}
                            </select>
                            <button
                              type="button"
                              onClick={() => handleRemoveSkill(sk.name)}
                              className="p-1 text-slate-400 hover:text-rose-500"
                              aria-label={`Remove ${sk.name}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden mt-2.5">
                          <div className={`h-full rounded-full transition-all ${LEVEL_STYLES[sk.level]?.bar}`} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Languages & Interests Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Languages */}
                  <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-4">
                    <h2 className="text-base font-bold flex items-center gap-2">
                      <Languages className="w-4 h-4 text-blue-600" /> Language Proficiency
                    </h2>
                    <form onSubmit={handleAddLanguage} className="flex gap-2">
                      <input
                        type="text"
                        value={newLangName}
                        onChange={(e) => setNewLangName(e.target.value)}
                        placeholder="Language"
                        className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                      />
                      <select
                        value={newLangLevel}
                        onChange={(e) => setNewLangLevel(e.target.value)}
                        className="px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                      >
                        {LANGUAGE_LEVELS.map((lvl) => (
                          <option key={lvl} value={lvl}>{lvl}</option>
                        ))}
                      </select>
                      <button type="submit" className="px-3 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold">
                        Add
                      </button>
                    </form>
                    <div className="space-y-2">
                      {user.languages.map((lang) => (
                        <div key={lang.id ?? lang.name} className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-sm">
                          <span>
                            <span className="font-medium">{lang.name}</span>
                            <span className="text-xs text-slate-500 ml-2">• {lang.level}</span>
                          </span>
                          <button type="button" onClick={() => handleRemoveLanguage(lang.name)} aria-label={`Remove ${lang.name}`} className="text-slate-400 hover:text-rose-500">
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Interests */}
                  <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-4">
                    <h2 className="text-base font-bold flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-purple-600" /> Interests
                    </h2>
                    <form onSubmit={handleAddInterest} className="flex gap-2">
                      <input
                        type="text"
                        value={newInterest}
                        onChange={(e) => setNewInterest(e.target.value)}
                        placeholder="Add an interest (e.g., Robotics)"
                        className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                      />
                      <button type="submit" className="px-3.5 py-2 rounded-xl bg-purple-600 text-white text-xs font-semibold">
                        Add
                      </button>
                    </form>
                    <div className="flex flex-wrap gap-2">
                      {user.interests.map((interest) => (
                        <span
                          key={interest}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 border border-purple-200 dark:border-purple-800"
                        >
                          {interest}
                          <button type="button" onClick={() => handleRemoveInterest(interest)} aria-label={`Remove ${interest}`}>
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Personal Projects */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-4">
                  <h2 className="text-base font-bold flex items-center gap-2">
                    <FolderGit2 className="w-4 h-4 text-indigo-600" /> Portfolio Projects
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {user.projects.map((p, idx) => (
                      <div key={p.id ?? `${p.title}-${idx}`} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
                        <div className="font-semibold text-sm flex items-center justify-between gap-2">
                          <span>{p.title}</span>
                          <div className="flex items-center gap-1.5">
                            <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                            <button
                              type="button"
                              onClick={() => handleRemoveUserProject(p.id)}
                              className="p-1 text-slate-400 hover:text-rose-500"
                              aria-label={`Remove ${p.title}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{p.description}</p>
                        <p className="text-[11px] font-medium text-blue-600 dark:text-blue-400 mt-2">{p.stack}</p>
                      </div>
                    ))}
                  </div>
                  <form onSubmit={handleAddUserProject} className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2">
                    <input
                      type="text"
                      value={newUserProject.title}
                      onChange={(e) => setNewUserProject({ ...newUserProject, title: e.target.value })}
                      placeholder="Project title"
                      className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                    />
                    <input
                      type="text"
                      value={newUserProject.stack}
                      onChange={(e) => setNewUserProject({ ...newUserProject, stack: e.target.value })}
                      placeholder="Tech stack"
                      className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                    />
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newUserProject.description}
                        onChange={(e) => setNewUserProject({ ...newUserProject, description: e.target.value })}
                        placeholder="Short description"
                        className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                      />
                      <button type="submit" className="px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold shrink-0">
                        Add
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </main>
        </div>

        {/* STUDENT DETAIL MODAL */}
        {selectedStudent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm" onClick={() => setSelectedStudentId(null)}>
            <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-4" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${selectedStudent.avatarGradient} text-white font-bold text-lg flex items-center justify-center`}>
                    {selectedStudent.initials}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold">{selectedStudent.name}</h3>
                    <p className="text-xs text-slate-500">{selectedStudent.college} • {selectedStudent.year}</p>
                    <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">{selectedStudent.branch}</p>
                  </div>
                </div>
                <button type="button" onClick={() => setSelectedStudentId(null)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300">{selectedStudent.bio}</p>
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Skills</h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedStudent.skills.map((sk) => (
                    <span key={sk.id ?? sk.name} className={`px-2.5 py-1 rounded-lg text-xs font-medium border ${LEVEL_STYLES[sk.level]?.badge}`}>
                      {sk.name} • {sk.level}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Projects</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedStudent.projects.map((p) => (
                    <span key={p} className="px-3 py-1 rounded-lg text-xs bg-slate-100 dark:bg-slate-800 font-medium">{p}</span>
                  ))}
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                {selectedStudent.connectedEmails.includes(user.email) ? (
                  <button
                    type="button"
                    onClick={() => handleDisconnectStudent(selectedStudent.id)}
                    title="Click to disconnect"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 dark:hover:bg-rose-950/50 dark:hover:text-rose-300 transition"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Connected (Remove)
                  </button>
                ) : selectedStudent.connectionStatus === 'PENDING_RECEIVED' ? (
                  <div className="flex-1 flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleConnectStudent(selectedStudent.id)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:opacity-95 transition"
                    >
                      <Check className="w-4 h-4" /> Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDisconnectStudent(selectedStudent.id, `Declined request from ${selectedStudent.name}`)}
                      className="px-3.5 py-2.5 rounded-xl text-sm font-semibold border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                    >
                      Decline
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleConnectStudent(selectedStudent.id)}
                    className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                      selectedStudent.pendingEmails.includes(user.email)
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                        : 'bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:opacity-95'
                    }`}
                  >
                    {selectedStudent.pendingEmails.includes(user.email) ? <Clock className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
                    {selectedStudent.pendingEmails.includes(user.email) ? 'Request Sent' : 'Connect'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleStartMessage(selectedStudent)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-semibold inline-flex items-center justify-center gap-1.5"
                >
                  <MessageSquare className="w-4 h-4" /> Send Message
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ORGANISE EVENT MODAL */}
        {showEventModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm" onClick={() => setShowEventModal(false)}>
            <form onSubmit={handleCreateEvent} className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-3" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold">Organise Online Event</h3>
                <button type="button" onClick={() => setShowEventModal(false)}><X className="w-4 h-4" /></button>
              </div>
              <input
                required
                type="text"
                value={newEvent.title}
                onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                placeholder="Event title (e.g., Spring Boot Buildathon)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={newEvent.category}
                  onChange={(e) => setNewEvent({ ...newEvent, category: e.target.value })}
                  className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                >
                  {EVENT_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <input
                  required
                  type="text"
                  value={newEvent.date}
                  onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
                  placeholder="Date (e.g., Jan 18, 2027)"
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={newEvent.organizer}
                  onChange={(e) => setNewEvent({ ...newEvent, organizer: e.target.value })}
                  placeholder="Organiser / College"
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
                <input
                  type="text"
                  value={newEvent.prize}
                  onChange={(e) => setNewEvent({ ...newEvent, prize: e.target.value })}
                  placeholder="Prize / Perks"
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>
              <input
                type="text"
                value={newEvent.tags}
                onChange={(e) => setNewEvent({ ...newEvent, tags: e.target.value })}
                placeholder="Tags (comma-separated, e.g., React, Java, AI)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
              <textarea
                rows={3}
                value={newEvent.description}
                onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                placeholder="Event description & eligibility"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
              <button type="submit" className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white text-sm font-semibold">
                Publish Event
              </button>
            </form>
          </div>
        )}

       {(loadingProfile || viewingProfile) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setViewingProfile(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xl space-y-4 max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {loadingProfile && !viewingProfile ? (
              <p className="text-sm text-slate-500 text-center py-6">Loading profile...</p>
            ) : (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold">{viewingProfile.fullName || viewingProfile.name}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {[viewingProfile.college, viewingProfile.branch || viewingProfile.department, viewingProfile.year]
                        .filter(Boolean)
                        .join(' • ')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setViewingProfile(null)}
                    className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-bold px-2 py-0.5"
                  >
                    ✕
                  </button>
                </div>

                {viewingProfile.bio && (
                  <p className="text-sm text-slate-600 dark:text-slate-300">{viewingProfile.bio}</p>
                )}

                {viewingProfile.skills?.length > 0 && (
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Skills</div>
                    <div className="flex flex-wrap gap-1.5">
                      {viewingProfile.skills.map((s, idx) => (
                        <span
                          key={s.id || s.name || idx}
                          className="px-2.5 py-1 rounded-lg text-xs bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300 font-medium"
                        >
                          {typeof s === 'string' ? s : `${s.name}${s.level ? ` (${s.level})` : ''}`}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {viewingProfile.interests?.length > 0 && (
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Interests</div>
                    <div className="flex flex-wrap gap-1.5">
                      {viewingProfile.interests.map((item, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded-md text-xs bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                        >
                          {typeof item === 'string' ? item : item.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {viewingProfile.projects?.length > 0 && (
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Projects</div>
                    <div className="space-y-1.5">
                      {viewingProfile.projects.map((p, idx) => (
                        <div key={p.id || idx} className="text-xs bg-slate-50 dark:bg-slate-800/70 p-2.5 rounded-lg">
                          <div className="font-semibold">{p.title || p.name}</div>
                          {p.description && <div className="text-slate-500 dark:text-slate-400 mt-0.5">{p.description}</div>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}


        {/* CREATE TEAM MODAL */}
        {showTeamModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold">
                {editingTeamId ? 'Update Team' : 'Create a Team'}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setShowTeamModal(false);
                  setEditingTeamId(null);
                }}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-bold px-2 py-0.5"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateTeam} className="space-y-3">
              <input
                required
                type="text"
                value={newTeam.name}
                onChange={(e) => setNewTeam({ ...newTeam, name: e.target.value })}
                placeholder="Team name *"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />

              <div className="grid grid-cols-3 gap-2">
                <input
                  required
                  type="text"
                  value={newTeam.event}
                  onChange={(e) => setNewTeam({ ...newTeam, event: e.target.value })}
                  placeholder="Hackathon or Project *"
                  className="col-span-2 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
                <input
                  required
                  type="number"
                  min={2}
                  max={20}
                  value={newTeam.maxMembers}
                  onChange={(e) => setNewTeam({ ...newTeam, maxMembers: e.target.value })}
                  placeholder="Max *"
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>

              <input
                required
                type="text"
                value={newTeam.neededRoles}
                onChange={(e) => setNewTeam({ ...newTeam, neededRoles: e.target.value })}
                placeholder="Roles needed (comma-separated) *"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />

              <input
                required
                type="text"
                value={newTeam.skillsRequired}
                onChange={(e) => setNewTeam({ ...newTeam, skillsRequired: e.target.value })}
                placeholder="Skills required (comma-separated) *"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />

              <textarea
                required
                rows={3}
                value={newTeam.description}
                onChange={(e) => setNewTeam({ ...newTeam, description: e.target.value })}
                placeholder="What are you building? *"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:opacity-95 shadow-sm"
              >
                {editingTeamId ? 'Save Changes' : 'Create Team'}
              </button>
            </form>
          </div>
        </div>
      )}


         {/* CREATE VIEWING PROFILE */} 

        {viewingProfile && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
    <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xl space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-lg font-bold">{viewingProfile.fullName}</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {viewingProfile.college} {viewingProfile.branch ? `• ${viewingProfile.branch}` : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setViewingProfile(null)}
          className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-bold"
        >
          ✕
        </button>
      </div>

      {viewingProfile.bio && (
        <p className="text-sm text-slate-600 dark:text-slate-300">{viewingProfile.bio}</p>
      )}

      {viewingProfile.skills?.length > 0 && (
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Skills</div>
          <div className="flex flex-wrap gap-1.5">
            {viewingProfile.skills.map((s) => (
              <span key={s.id || s.name} className="px-2.5 py-1 rounded-lg text-xs bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300 font-medium">
                {s.name} {s.level ? `(${s.level})` : ''}
              </span>
            ))}
          </div>
        </div>
      )}

      {viewingProfile.projects?.length > 0 && (
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Projects</div>
          <div className="space-y-1.5">
            {viewingProfile.projects.map((p) => (
              <div key={p.id || p.title} className="text-xs bg-slate-50 dark:bg-slate-800/70 p-2 rounded-lg">
                <div className="font-semibold">{p.title}</div>
                {p.description && <div className="text-slate-500 dark:text-slate-400 mt-0.5">{p.description}</div>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  </div>
)}


        {/* PUBLISH PROJECT MODAL */}
        {showProjectModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm" onClick={() => setShowProjectModal(false)}>
            <form onSubmit={handleCreateProject} className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-3" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold">Publish Project Idea</h3>
                <button type="button" onClick={() => setShowProjectModal(false)}><X className="w-4 h-4" /></button>
              </div>
              <input
                required
                type="text"
                value={newProject.title}
                onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                placeholder="Project title"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
              <select
                value={newProject.stage}
                onChange={(e) => setNewProject({ ...newProject, stage: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              >
                <option value="Idea / Recruiting">Idea / Recruiting</option>
                <option value="Prototype">Prototype</option>
                <option value="In Progress">In Progress</option>
              </select>
              <input
                type="text"
                value={newProject.stack}
                onChange={(e) => setNewProject({ ...newProject, stack: e.target.value })}
                placeholder="Tech stack (comma-separated, e.g., React.js, Spring Boot)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
              <textarea
                rows={3}
                value={newProject.description}
                onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                placeholder="Describe your idea and what collaborators you need"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
              <button type="submit" className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white text-sm font-semibold">
                Publish Idea
              </button>
            </form>
          </div>
        )}

        {/* CREATE COMMUNITY MODAL */}
        {showCommunityModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm" onClick={() => setShowCommunityModal(false)}>
            <form onSubmit={handleCreateCommunity} className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-3" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold">Create Community</h3>
                <button type="button" onClick={() => setShowCommunityModal(false)}><X className="w-4 h-4" /></button>
              </div>
              <input
                required
                type="text"
                value={newCommunity.name}
                onChange={(e) => setNewCommunity({ ...newCommunity, name: e.target.value })}
                placeholder="Community name"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
              <select
                value={newCommunity.category}
                onChange={(e) => setNewCommunity({ ...newCommunity, category: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              >
                <option value="Engineering">Engineering</option>
                <option value="Artificial Intelligence">Artificial Intelligence</option>
                <option value="Design">Design</option>
                <option value="Events & Teams">Events & Teams</option>
                <option value="Languages & Culture">Languages & Culture</option>
              </select>
              <textarea
                rows={3}
                value={newCommunity.description}
                onChange={(e) => setNewCommunity({ ...newCommunity, description: e.target.value })}
                placeholder="What is this community about?"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
              <button type="submit" className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white text-sm font-semibold">
                Create Community
              </button>
            </form>
          </div>
        )}



        {/* TOAST */}
        {toast && (
          <div className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-medium shadow-xl flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 dark:text-emerald-600" />
            {toast}
          </div>
        )}
      </div>
    </div>
  );
}
