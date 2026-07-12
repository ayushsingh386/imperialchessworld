 import React, { useState, useEffect, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { useQuery } from "@tanstack/react-query";
import { fetchTournaments } from "@/lib/tournaments";
import {
  Calendar as CalendarIcon,
  Users,
  CheckCircle,
  AlertCircle,
  MapPin,
  Clock,
  TrendingUp,
  Plus,
  Trash2,
  Download,
  UserCheck,
  Settings,
  Lock,
  Unlock,
  Volume2,
  BookOpen,
  Smartphone,
  Sparkles,
  Share2,
  Coffee,
  Flame,
  ShieldAlert,
  ChevronRight,
  TrendingDown,
  Info,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as ChartTooltip,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  Legend,
} from "recharts";

// ─── TYPES & INTERFACES ──────────────────────────────────────────────────────

interface Booking {
  id: string;
  name: string;
  mobile: string;
  rating: string; // From dropdown: "Beginner (Under 800)" | "800–1200" | "1200–1600" | "1600–2000" | "2000+"
  date: string; // YYYY-MM-DD
  timeSlotId: string;
  membershipType: string; // "Hourly Pass" | "Monthly Membership" | "Annual Membership"
  status: "approved" | "pending" | "cancelled";
  isResident?: boolean;
  isWalkIn?: boolean;
}

interface TimeSlot {
  id: string;
  start: string; // e.g. "09:00 AM"
  end: string;   // e.g. "10:00 AM"
}

interface AdminSettings {
  totalBoards: number;
  disabledBoards: number[]; // Array of board numbers (1-indexed) under maintenance
  minResidentPlayers: number; // e.g. 3
  enableWhatsAppSim: boolean;
}

// Default Time Slots
const DEFAULT_TIME_SLOTS: TimeSlot[] = [
  { id: "slot_09_10", start: "09:00 AM", end: "10:00 AM" },
  { id: "slot_10_11", start: "10:00 AM", end: "11:00 AM" },
  { id: "slot_11_12", start: "11:00 AM", end: "12:00 PM" },
  { id: "slot_12_01", start: "12:00 PM", end: "01:00 PM" },
  { id: "slot_14_16", start: "02:00 PM", end: "04:00 PM" },
  { id: "slot_20_22", start: "08:00 PM", end: "10:00 PM" },
];

// Helper to seed initial mock bookings for demonstrating active dashboard
const getLocalDateString = (offsetDays: number) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split("T")[0];
};

const SEED_MOCK_BOOKINGS = (): Booking[] => {
  return [];
};

export default function ClubBooking() {
  // Fetch Tournaments for Upcoming Events
  const { data: dbTournaments = [] } = useQuery({
    queryKey: ["tournaments"],
    queryFn: fetchTournaments,
    retry: false,
  });

  const upcomingEvents = useMemo(() => {
    // Filter active/published tournaments
    let list = dbTournaments.filter(t => t.is_published);
    
    // If no tournaments exist or there is an error/empty db, use premium fallback events
    if (list.length === 0) {
      list = [
        {
          id: "mock_t1",
          name: "Vasai Weekly Blitz Arena",
          start_date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          start_time: "07:00 PM",
          entry_fee: 150,
        },
        {
          id: "mock_t2",
          name: "Imperial Rapid Championship",
          start_date: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          start_time: "11:00 AM",
          entry_fee: 300,
        },
        {
          id: "mock_t3",
          name: "FIDE Master Simultaneous Exhibition",
          start_date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          start_time: "06:00 PM",
          entry_fee: 500,
        },
        {
          id: "mock_t4",
          name: "Chess Puzzle Solving Social",
          start_date: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          start_time: "05:00 PM",
          entry_fee: 0,
        }
      ] as any[];
    }
    
    return list;
  }, [dbTournaments]);

  // ─── STATE MANAGEMENT ──────────────────────────────────────────────────────
  
  // Active selected date
  const [selectedDate, setSelectedDate] = useState<string>(getLocalDateString(0));
  
  // Bookings list
  const [bookings, setBookings] = useState<Booking[]>(() => {
    const local = localStorage.getItem("icw_club_bookings");
    if (local) {
      const parsed = JSON.parse(local);
      // If the localStorage contains only mock bookings, let's clear them out to start clean
      if (parsed.some((b: any) => b.id.startsWith("mock_"))) {
        localStorage.removeItem("icw_club_bookings");
        return [];
      }
      return parsed;
    }
    return [];
  });

  // Admin settings
  const [adminSettings, setAdminSettings] = useState<AdminSettings>(() => {
    const local = localStorage.getItem("icw_club_settings");
    if (local) return JSON.parse(local);
    return {
      totalBoards: 15,
      disabledBoards: [4], // Board 4 under maintenance by default
      minResidentPlayers: 3,
      enableWhatsAppSim: true
    };
  });

  // Time Slots
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>(() => {
    const local = localStorage.getItem("icw_club_slots");
    return local ? JSON.parse(local) : DEFAULT_TIME_SLOTS;
  });

  // Admin Mode States
  const [isAdminMode, setIsAdminMode] = useState<boolean>(false);
  const [adminPasswordInput, setAdminPasswordInput] = useState<string>("");
  const [isAdminUnlocked, setIsAdminUnlocked] = useState<boolean>(false);
  const [showAdminUnlockError, setShowAdminUnlockError] = useState<boolean>(false);

  // Form Fields
  const [formName, setFormName] = useState("");
  const [formMobile, setFormMobile] = useState("");
  const [formRating, setFormRating] = useState("Beginner (Under 800)");
  const [formDate, setFormDate] = useState(getLocalDateString(0));
  const [formSlot, setFormSlot] = useState(DEFAULT_TIME_SLOTS[0].id);
  const [formMembership, setFormMembership] = useState("Hourly Pass");

  // Notifications / Success Feedback
  const [bookingConfirmation, setBookingConfirmation] = useState<Booking | null>(null);
  const [showWhatsAppToast, setShowWhatsAppToast] = useState<boolean>(false);
  const [whatsAppToastMsg, setWhatsAppToastMsg] = useState("");

  // Admin Control Temporary States
  const [newSlotStart, setNewSlotStart] = useState("");
  const [newSlotEnd, setNewSlotEnd] = useState("");
  const [walkinName, setWalkinName] = useState("");
  const [walkinMobile, setWalkinMobile] = useState("");
  const [walkinRating, setWalkinRating] = useState("1200–1600");
  const [walkinSlot, setWalkinSlot] = useState("");
  const [movingBooking, setMovingBooking] = useState<Booking | null>(null);
  const [moveToDate, setMoveToDate] = useState("");
  const [moveToSlot, setMoveToSlot] = useState("");

  // Refs for scrolling
  const bookingFormRef = useRef<HTMLDivElement>(null);
  const adminPanelRef = useRef<HTMLDivElement>(null);

  // Save changes to LocalStorage
  useEffect(() => {
    localStorage.setItem("icw_club_bookings", JSON.stringify(bookings));
  }, [bookings]);

  useEffect(() => {
    localStorage.setItem("icw_club_settings", JSON.stringify(adminSettings));
  }, [adminSettings]);

  useEffect(() => {
    localStorage.setItem("icw_club_slots", JSON.stringify(timeSlots));
  }, [timeSlots]);

  // Set default walkinSlot when slots load
  useEffect(() => {
    if (timeSlots.length > 0) {
      setWalkinSlot(timeSlots[0].id);
    }
  }, [timeSlots]);

  // ─── CALENDAR GENERATOR ────────────────────────────────────────────────────
  const calendarDays = useMemo(() => {
    const days = [];
    const today = new Date();
    const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    
    for (let i = 0; i < 10; i++) {
      const d = new Date();
      d.setDate(today.getDate() + i);
      const dateStr = d.toISOString().split("T")[0];
      
      // Calculate Stats for this day to show on the calendar card
      const dayBookings = bookings.filter(b => b.date === dateStr && b.status !== "cancelled");
      
      // Apply resident club player logic to all slots on this day to find registered count
      let totalPlayersForDay = 0;
      timeSlots.forEach(slot => {
        const publicCount = dayBookings.filter(b => b.timeSlotId === slot.id).length;
        const residentCount = publicCount < adminSettings.minResidentPlayers 
          ? (adminSettings.minResidentPlayers - publicCount) 
          : 0;
        totalPlayersForDay += (publicCount + residentCount);
      });

      const activeBoards = adminSettings.totalBoards - adminSettings.disabledBoards.length;
      const peakSlotPlayers = Math.max(...timeSlots.map(slot => {
        const publicCount = dayBookings.filter(b => b.timeSlotId === slot.id).length;
        const residentCount = publicCount < adminSettings.minResidentPlayers ? (adminSettings.minResidentPlayers - publicCount) : 0;
        return publicCount + residentCount;
      }), 0);

      // Average ELO estimation
      let eloSum = 0;
      let count = 0;
      const eloMap: Record<string, number> = {
        "Beginner (Under 800)": 600,
        "800–1200": 1000,
        "1200–1600": 1400,
        "1600–2000": 1800,
        "2000+": 2200
      };

      dayBookings.forEach(b => {
        const elo = eloMap[b.rating] || 1200;
        eloSum += elo;
        count++;
      });

      // Add mock resident players ELO to average (they average ~1500 ELO)
      timeSlots.forEach(slot => {
        const publicCount = dayBookings.filter(b => b.timeSlotId === slot.id).length;
        if (publicCount < adminSettings.minResidentPlayers) {
          const residentsNeeded = adminSettings.minResidentPlayers - publicCount;
          // Assign resident ratings: 1200, 1600, 2000
          if (residentsNeeded >= 1) { eloSum += 1800; count++; }
          if (residentsNeeded >= 2) { eloSum += 1400; count++; }
          if (residentsNeeded >= 3) { eloSum += 2200; count++; }
        }
      });

      const avgElo = count > 0 ? Math.round(eloSum / count) : 1200;

      // Smart Occupancy Label for the entire day
      let occupancyLabel = "Quiet";
      if (totalPlayersForDay > 40) occupancyLabel = "Almost Full";
      else if (totalPlayersForDay > 25) occupancyLabel = "Busy";
      else if (totalPlayersForDay > 12) occupancyLabel = "Good Time";

      days.push({
        dateString: dateStr,
        dayName: weekdays[d.getDay()],
        dayNum: d.getDate(),
        month: months[d.getMonth()],
        totalPlayers: totalPlayersForDay,
        occupancyLabel,
        avgElo,
        isToday: i === 0,
      });
    }
    return days;
  }, [bookings, timeSlots, adminSettings]);

  // ─── DYNAMIC STATISTICS & CALCULATIONS FOR ACTIVE DATE ────────────────────
  
  // Bookings for selected date
  const selectedDateBookings = useMemo(() => {
    return bookings.filter(b => b.date === selectedDate && b.status !== "cancelled");
  }, [bookings, selectedDate]);

  // Boards configuration
  const activeBoardsCount = useMemo(() => {
    return Math.max(0, adminSettings.totalBoards - adminSettings.disabledBoards.length);
  }, [adminSettings]);

  // Dynamic slot stats compilation (with resident club player injection)
  const slotStats = useMemo(() => {
    return timeSlots.map(slot => {
      const publicBookings = selectedDateBookings.filter(b => b.timeSlotId === slot.id);
      const publicCount = publicBookings.length;
      
      // Resident players calculation
      const minRes = adminSettings.minResidentPlayers;
      const residentCount = publicCount < minRes ? (minRes - publicCount) : 0;
      
      const totalPlayers = publicCount + residentCount;
      const boardsOccupied = Math.ceil(totalPlayers / 2);
      const availableBoards = Math.max(0, activeBoardsCount - boardsOccupied);
      
      // Smart Occupancy Logic (from guidelines)
      let occupancyBadge = "Quiet";
      let occupancyColor = "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
      if (totalPlayers >= 19) {
        occupancyBadge = "Almost Full";
        occupancyColor = "bg-rose-500/10 text-rose-400 border-rose-500/20";
      } else if (totalPlayers >= 13) {
        occupancyBadge = "Busy";
        occupancyColor = "bg-amber-500/10 text-amber-400 border-amber-500/20";
      } else if (totalPlayers >= 6) {
        occupancyBadge = "Good Time";
        occupancyColor = "bg-cyan-500/10 text-cyan-400 border-cyan-500/20";
      }

      // Slot Slot status: Available / Filling Fast / Almost Full / Full
      let slotStatus = "Available";
      let statusColor = "text-emerald-400";
      
      if (availableBoards === 0) {
        slotStatus = "Full";
        statusColor = "text-rose-400";
      } else if (availableBoards <= 2) {
        slotStatus = "Almost Full";
        statusColor = "text-rose-300";
      } else if (availableBoards <= 5) {
        slotStatus = "Filling Fast";
        statusColor = "text-amber-400";
      }

      return {
        ...slot,
        publicCount,
        residentCount,
        totalPlayers,
        availableBoards,
        boardsOccupied,
        occupancyBadge,
        occupancyColor,
        slotStatus,
        statusColor,
      };
    });
  }, [timeSlots, selectedDateBookings, activeBoardsCount, adminSettings]);

  // Overall dashboard figures for selected date
  const dashboardStats = useMemo(() => {
    const totalPlayersToday = slotStats.reduce((sum, s) => sum + s.totalPlayers, 0);
    const totalPublicToday = slotStats.reduce((sum, s) => sum + s.publicCount, 0);
    
    // Find current playing count if selectedDate is today
    const now = new Date();
    const currentHour = now.getHours();
    const currentMin = now.getMinutes();
    const currentTimeVal = currentHour * 60 + currentMin;

    let playersCurrentlyPlaying = 0;
    
    if (selectedDate === getLocalDateString(0)) {
      // Parse slot times and check if current time fits
      slotStats.forEach(slot => {
        const startVal = parseTimeToMinutes(slot.start);
        const endVal = parseTimeToMinutes(slot.end);
        if (currentTimeVal >= startVal && currentTimeVal <= endVal) {
          playersCurrentlyPlaying += slot.totalPlayers;
        }
      });
    }

    // Peak Time Today
    let peakSlot = "None";
    let maxPlayers = -1;
    slotStats.forEach(slot => {
      if (slot.totalPlayers > maxPlayers) {
        maxPlayers = slot.totalPlayers;
        peakSlot = `${slot.start} – ${slot.end}`;
      }
    });

    // Current occupancy percentage (based on active peak capacity or average occupancy)
    const avgOccupiedBoards = slotStats.reduce((sum, s) => sum + s.boardsOccupied, 0) / (slotStats.length || 1);
    const currentOccupancyRate = activeBoardsCount > 0 
      ? Math.min(100, Math.round((avgOccupiedBoards / activeBoardsCount) * 100)) 
      : 0;

    // Status: Open / Closing Soon / Full
    let clubStatus = "Open";
    let statusTheme = "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
    
    // Simple logic based on current hour
    if (currentHour >= 21 || currentHour < 9) {
      clubStatus = "Closed";
      statusTheme = "bg-rose-500/10 text-rose-400 border-rose-500/20";
    } else if (currentHour === 20 || currentHour === 12) {
      clubStatus = "Closing Soon";
      statusTheme = "bg-amber-500/10 text-amber-400 border-amber-500/20";
    }

    // Override if average occupancy is full
    const totalBoardsAcrossDay = activeBoardsCount * slotStats.length;
    const occupiedBoardsAcrossDay = slotStats.reduce((sum, s) => sum + s.boardsOccupied, 0);
    if (occupiedBoardsAcrossDay >= totalBoardsAcrossDay && totalBoardsAcrossDay > 0) {
      clubStatus = "Full";
      statusTheme = "bg-rose-500/10 text-rose-400 border-rose-500/20";
    }

    return {
      totalPlayersToday,
      totalPublicToday,
      playersCurrentlyPlaying,
      peakSlot,
      currentOccupancyRate,
      clubStatus,
      statusTheme
    };
  }, [slotStats, selectedDate, activeBoardsCount]);

  // Rating Distribution Calculation (Public + Residents)
  const ratingDistribution = useMemo(() => {
    let beginnerCount = 0;
    let intermediateCount = 0;
    let advancedCount = 0;
    let expertCount = 0;

    selectedDateBookings.forEach(b => {
      if (b.rating === "Beginner (Under 800)") beginnerCount++;
      else if (b.rating === "800–1200") intermediateCount++;
      else if (b.rating === "1200–1600") intermediateCount++;
      else if (b.rating === "1600–2000") advancedCount++;
      else if (b.rating === "2000+") expertCount++;
    });

    // Add resident player distributions deterministically
    slotStats.forEach(slot => {
      const resCount = slot.residentCount;
      if (resCount >= 1) advancedCount++; // Resident 1
      if (resCount >= 2) intermediateCount++; // Resident 2
      if (resCount >= 3) expertCount++; // Resident 3
      if (resCount >= 4) beginnerCount++; // Extra Resident
    });

    const total = beginnerCount + intermediateCount + advancedCount + expertCount;
    const getPercent = (count: number) => total > 0 ? Math.round((count / total) * 100) : 0;

    return [
      { name: "Beginner (0–800)", count: beginnerCount, percentage: getPercent(beginnerCount), color: "#f43f5e" }, // Rose
      { name: "Intermediate (800–1400)", count: intermediateCount, percentage: getPercent(intermediateCount), color: "#fbbf24" }, // Amber
      { name: "Advanced (1400–1800)", count: advancedCount, percentage: getPercent(advancedCount), color: "#06b6d4" }, // Cyan
      { name: "Expert (1800+)", count: expertCount, percentage: getPercent(expertCount), color: "#a855f7" }, // Purple
    ];
  }, [selectedDateBookings, slotStats]);

  // ─── ADMIN ANALYTICS GRAPH DATA ───────────────────────────────────────────
  
  // Weekly booking registrations breakdown
  const dailyStatsGraphData = useMemo(() => {
    return calendarDays.slice(0, 7).map(day => ({
      name: `${day.dayName} ${day.dayNum}`,
      Players: day.totalPlayers,
      ELO: day.avgElo,
    }));
  }, [calendarDays]);

  // Hourly / Peak Slot occupancy graph data
  const peakTimeGraphData = useMemo(() => {
    return slotStats.map(s => ({
      slot: `${s.start}`,
      Players: s.totalPlayers,
      Public: s.publicCount,
      Residents: s.residentCount,
    }));
  }, [slotStats]);

  // ─── HELPER FUNCTIONS ──────────────────────────────────────────────────────
  
  function parseTimeToMinutes(timeStr: string): number {
    // Format: "HH:MM AM/PM"
    const parts = timeStr.split(" ");
    const timeParts = parts[0].split(":");
    let hours = parseInt(timeParts[0]);
    const minutes = parseInt(timeParts[1]);
    const ampm = parts[1];
    
    if (ampm === "PM" && hours < 12) hours += 12;
    if (ampm === "AM" && hours === 12) hours = 0;
    
    return hours * 60 + minutes;
  }

  // Pre-fill form when user clicks "Reserve Seat" on a slot card
  const handleReserveClick = (slotId: string) => {
    setFormSlot(slotId);
    setFormDate(selectedDate);
    if (bookingFormRef.current) {
      bookingFormRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Submit Reservation
  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formMobile.trim()) {
      alert("Please fill in your Name and Mobile Number.");
      return;
    }

    const newBooking: Booking = {
      id: `booking_${Date.now()}`,
      name: formName,
      mobile: formMobile,
      rating: formRating,
      date: formDate,
      timeSlotId: formSlot,
      membershipType: formMembership,
      status: "approved", // Automatically approved on public flow for instant seat guarantee
    };

    setBookings(prev => [newBooking, ...prev]);

    // Show Confirmation Dialog
    setBookingConfirmation(newBooking);

    // Simulated WhatsApp integration
    if (adminSettings.enableWhatsAppSim) {
      const slot = timeSlots.find(s => s.id === formSlot);
      const timeLabel = slot ? `${slot.start} – ${slot.end}` : "";
      
      setWhatsAppToastMsg(`Confirmation text sent to +91 ${formMobile}: "Imperial Chess Club: Seat confirmed for ${formName} on ${formDate} (${timeLabel}). ELO Group: ${formRating}. See you soon!"`);
      setShowWhatsAppToast(true);
      setTimeout(() => {
        setShowWhatsAppToast(false);
      }, 7000);
    }

    // Reset Form fields
    setFormName("");
    setFormMobile("");
  };

  // Admin Login Handler
  const handleAdminUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPasswordInput === "1234") {
      setIsAdminUnlocked(true);
      setShowAdminUnlockError(false);
      if (adminPanelRef.current) {
        setTimeout(() => {
          adminPanelRef.current?.scrollIntoView({ behavior: "smooth" });
        }, 100);
      }
    } else {
      setShowAdminUnlockError(true);
    }
  };

  // Admin Actions: Board Enable/Disable
  const toggleBoardStatus = (boardNum: number) => {
    const isCurrentlyDisabled = adminSettings.disabledBoards.includes(boardNum);
    setAdminSettings(prev => ({
      ...prev,
      disabledBoards: isCurrentlyDisabled
        ? prev.disabledBoards.filter(b => b !== boardNum)
        : [...prev.disabledBoards, boardNum]
    }));
  };

  // Admin Actions: Change total boards count
  const handleTotalBoardsChange = (newVal: number) => {
    setAdminSettings(prev => ({
      ...prev,
      totalBoards: Math.max(1, newVal)
    }));
  };

  // Admin Actions: Change minimum Resident count
  const handleMinResidentChange = (newVal: number) => {
    setAdminSettings(prev => ({
      ...prev,
      minResidentPlayers: Math.max(0, newVal)
    }));
  };

  // Admin Actions: Create custom time slot
  const handleCreateSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSlotStart || !newSlotEnd) return;
    const newId = `slot_${Date.now()}`;
    const newSlot: TimeSlot = { id: newId, start: newSlotStart, end: newSlotEnd };
    setTimeSlots(prev => [...prev, newSlot]);
    setNewSlotStart("");
    setNewSlotEnd("");
  };

  // Admin Actions: Delete time slot
  const handleDeleteSlot = (id: string) => {
    if (timeSlots.length <= 1) {
      alert("At least one time slot must exist.");
      return;
    }
    setTimeSlots(prev => prev.filter(s => s.id !== id));
    // Cancel or alert for bookings on this slot?
    setBookings(prev => prev.filter(b => b.timeSlotId !== id));
  };

  // Admin Actions: Approve booking
  const handleApproveBooking = (id: string) => {
    setBookings(prev => prev.map(b => b.id === id ? { ...b, status: "approved" as const } : b));
  };

  // Admin Actions: Cancel booking
  const handleCancelBooking = (id: string) => {
    setBookings(prev => prev.map(b => b.id === id ? { ...b, status: "cancelled" as const } : b));
  };

  // Admin Actions: Add walk-in player
  const handleAddWalkin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!walkinName.trim()) return;

    const newBooking: Booking = {
      id: `walkin_${Date.now()}`,
      name: walkinName,
      mobile: walkinMobile || "Walk-In",
      rating: walkinRating,
      date: selectedDate,
      timeSlotId: walkinSlot,
      membershipType: "Hourly Pass",
      status: "approved",
      isWalkIn: true
    };

    setBookings(prev => [newBooking, ...prev]);
    setWalkinName("");
    setWalkinMobile("");
  };

  // Admin Actions: Set booking in motion to reschedule
  const startMoveBooking = (booking: Booking) => {
    setMovingBooking(booking);
    setMoveToDate(booking.date);
    setMoveToSlot(booking.timeSlotId);
  };

  // Admin Actions: Execute reschedule booking
  const confirmMoveBooking = () => {
    if (!movingBooking) return;
    setBookings(prev => prev.map(b => b.id === movingBooking.id ? { ...b, date: moveToDate, timeSlotId: moveToSlot } : b));
    setMovingBooking(null);
  };

  // Exporter
  const handleExportCSV = () => {
    const activeBookings = bookings.filter(b => b.date === selectedDate);
    if (activeBookings.length === 0) {
      alert("No registrations to export for this date.");
      return;
    }

    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Booking ID,Player Name,Mobile,Chess Rating,Date,Time Slot,Membership Type,Status,Walk-in\n";
    
    activeBookings.forEach(b => {
      const slot = timeSlots.find(s => s.id === b.timeSlotId);
      const slotLabel = slot ? `${slot.start}-${slot.end}` : b.timeSlotId;
      csvContent += `"${b.id}","${b.name}","${b.mobile}","${b.rating}","${b.date}","${slotLabel}","${b.membershipType}","${b.status}","${b.isWalkIn ? 'Yes' : 'No'}"\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `ICW_Club_Registrations_${selectedDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <main className="bg-background text-foreground min-h-screen relative font-sans">
      <Nav />

      {/* WhatsApp simulated push notification */}
      {showWhatsAppToast && (
        <div className="fixed top-6 right-6 z-[999] max-w-sm w-full bg-emerald-950/90 border border-emerald-500/30 text-emerald-200 px-5 py-4 rounded-2xl shadow-2xl backdrop-blur-md flex items-start gap-3 animate-in slide-in-from-top-10 fade-in duration-300">
          <Smartphone className="text-emerald-400 shrink-0 mt-0.5" size={20} />
          <div>
            <div className="text-xs font-black uppercase tracking-wider text-emerald-400 mb-1">WhatsApp Alert Sent</div>
            <p className="text-xs leading-relaxed opacity-90">{whatsAppToastMsg}</p>
          </div>
        </div>
      )}

      {/* ─── HERO SECTION ────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden pt-36 pb-20 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.15),rgba(255,255,255,0))]">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
        
        {/* Floating Chess Pieces Graphic */}
        <div className="absolute top-1/4 left-10 text-9xl text-neutral-300/10 pointer-events-none select-none hidden md:block">♞</div>
        <div className="absolute top-1/3 right-12 text-9xl text-neutral-300/10 pointer-events-none select-none hidden md:block">♟</div>

        <div className="mx-auto max-w-5xl px-6 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface border border-border text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-6 shadow-sm">
            <span className="flex h-2 w-2 rounded-full bg-brand-coral animate-pulse" />
            Live Seat Guarantee System
          </div>
          
          <h1 className="display-1 text-5xl sm:text-7xl font-extrabold tracking-tight">
            Imperial Chess <span className="text-brand-gradient">World Club</span>
          </h1>
          
          <p className="mt-5 text-xl font-bold uppercase tracking-widest text-brand-coral">
            Play Unlimited Chess. Meet New Players. Improve Every Game.
          </p>
          
          <p className="mt-6 text-base sm:text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed font-light">
            Join Vasai's premium air-conditioned chess club where players of all ages and ratings come together to enjoy casual games, rapid, blitz, classical chess, practice sessions, and community events.
            <span className="block mt-2 font-semibold text-foreground">Open before academy hours and after coaching sessions.</span>
          </p>

          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <button
              onClick={() => {
                if (bookingFormRef.current) bookingFormRef.current.scrollIntoView({ behavior: "smooth" });
              }}
              className="bg-cta-gradient text-white px-8 py-4 rounded-2xl font-bold uppercase tracking-wider text-[12px] shadow-lg shadow-brand-coral/20 hover:scale-[1.02] active:scale-95 transition-all duration-300"
            >
              Join Today's Session
            </button>
            <a
              href="#pricing"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById("pricing")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="bg-white/80 border border-border text-black px-8 py-4 rounded-2xl font-bold uppercase tracking-wider text-[12px] hover:bg-black hover:text-white transition-all duration-300 shadow-sm"
            >
              Become a Member
            </a>
          </div>
        </div>
      </section>

      {/* ─── CALENDAR DAY SELECTOR ───────────────────────────────────────────── */}
      <section className="py-8 bg-surface/50 border-y border-border">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <CalendarIcon size={16} className="text-brand-purple" />
              <h2 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Browse Upcoming Days</h2>
            </div>
            <span className="text-[10px] text-muted-foreground uppercase font-black tracking-widest hidden sm:inline">Select a date to check availability</span>
          </div>

          {/* Horizontal scroll calendar */}
          <div className="flex gap-3 overflow-x-auto pb-4 pt-1 px-1 snap-x scrollbar-hide">
            {calendarDays.map((day) => {
              const isActive = selectedDate === day.dateString;
              return (
                <button
                  key={day.dateString}
                  onClick={() => {
                    setSelectedDate(day.dateString);
                    setFormDate(day.dateString);
                  }}
                  className={`flex-none w-[150px] snap-start rounded-2xl p-4 border text-left transition-all duration-300 relative overflow-hidden ${
                    isActive
                      ? "bg-black text-white border-black shadow-[0_15px_30px_-5px_rgba(0,0,0,0.2)] scale-[1.02] z-10"
                      : "bg-white text-black border-border/80 hover:border-black/30 hover:shadow-md"
                  }`}
                >
                  <div className="text-[10px] font-black uppercase tracking-wider opacity-60">
                    {day.dayName} {day.isToday ? "· Today" : ""}
                  </div>
                  <div className="text-2xl font-black mt-1">{day.dayNum}</div>
                  <div className="text-xs font-bold opacity-80">{day.month}</div>
                  
                  <div className="mt-4 flex flex-col gap-1 text-[10px]">
                    <div className="flex items-center gap-1">
                      <Users size={10} className={isActive ? "text-brand-coral" : "text-brand-purple"} />
                      <span>{day.totalPlayers} Players</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <TrendingUp size={10} className="text-cyan-500" />
                      <span>~{day.avgElo} ELO</span>
                    </div>
                  </div>

                  <span className={`absolute top-2 right-2 text-[8px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider ${
                    day.occupancyLabel === "Almost Full"
                      ? "bg-rose-500/10 text-rose-400"
                      : day.occupancyLabel === "Busy"
                      ? "bg-amber-500/10 text-amber-500"
                      : day.occupancyLabel === "Good Time"
                      ? "bg-emerald-500/10 text-emerald-600"
                      : "bg-muted text-muted-foreground"
                  }`}>
                    {day.occupancyLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── CLUB AVAILABILITY DASHBOARD ─────────────────────────────────────── */}
      <section className="py-12 bg-background">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-10">
            <div>
              <p className="eyebrow uppercase">Real-Time Stats</p>
              <h2 className="text-3xl font-black tracking-tight mt-1">Club Availability Dashboard</h2>
            </div>
            <div className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-surface border border-border">
              <span className="text-xs font-black uppercase tracking-wider text-muted-foreground">Active Date:</span>
              <span className="text-xs font-black uppercase tracking-wider text-foreground">
                {new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
              </span>
            </div>
          </div>

          {/* Stat Cards Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {/* Live Status Card */}
            <div className="glass-3d rounded-3xl p-6 flex flex-col justify-between min-h-[140px] relative overflow-hidden bg-white">
              <div>
                <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Live Status</div>
                <div className="flex items-center gap-1.5 mt-2">
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${dashboardStats.statusTheme}`}>
                    {dashboardStats.clubStatus}
                  </span>
                </div>
              </div>
              <p className="text-[10px] text-muted-foreground mt-4 leading-normal">Operational status at this moment.</p>
            </div>

            {/* Chess Boards Card */}
            <div className="glass-3d rounded-3xl p-6 flex flex-col justify-between min-h-[140px] bg-white">
              <div>
                <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Chess Board Inventory</div>
                <div className="text-3xl font-black mt-2">{activeBoardsCount} <span className="text-sm font-normal text-muted-foreground">Active</span></div>
              </div>
              <p className="text-[10px] text-muted-foreground mt-4">
                Total: {adminSettings.totalBoards} ({adminSettings.disabledBoards.length} in maintenance).
              </p>
            </div>

            {/* Registered Players Card */}
            <div className="glass-3d rounded-3xl p-6 flex flex-col justify-between min-h-[140px] bg-white">
              <div>
                <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Registered Today</div>
                <div className="text-3xl font-black mt-2">
                  {dashboardStats.totalPlayersToday}{" "}
                  <span className="text-xs font-normal text-muted-foreground">({dashboardStats.totalPublicToday} Public)</span>
                </div>
              </div>
              <p className="text-[10px] text-muted-foreground mt-4">Includes dynamically matched resident players.</p>
            </div>

            {/* Currently Playing Card */}
            <div className="glass-3d rounded-3xl p-6 flex flex-col justify-between min-h-[140px] bg-white">
              <div>
                <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Currently Playing</div>
                <div className="text-3xl font-black mt-2">
                  {dashboardStats.playersCurrentlyPlaying}
                </div>
              </div>
              <p className="text-[10px] text-muted-foreground mt-4">
                {selectedDate === getLocalDateString(0) ? "Players currently sitting at boards." : "Only active for current date."}
              </p>
            </div>
          </div>

          {/* Secondary Stats Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            <div className="glass-3d rounded-3xl p-6 bg-white flex items-center justify-between">
              <div>
                <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Peak Occupancy Slot</div>
                <div className="text-lg font-black mt-1 text-black">{dashboardStats.peakSlot}</div>
              </div>
              <Clock className="text-brand-purple opacity-40" size={24} />
            </div>

            <div className="glass-3d rounded-3xl p-6 bg-white flex items-center justify-between">
              <div>
                <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Average Board Occupancy</div>
                <div className="text-lg font-black mt-1 text-black">{dashboardStats.currentOccupancyRate}%</div>
              </div>
              <TrendingUp className="text-emerald-500 opacity-40" size={24} />
            </div>

            <div className="glass-3d rounded-3xl p-6 bg-white flex items-center justify-between">
              <div>
                <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Resident Support Players</div>
                <div className="text-lg font-black mt-1 text-black">Active</div>
              </div>
              <UserCheck className="text-brand-coral opacity-40" size={24} />
            </div>
          </div>
        </div>
      </section>

      {/* ─── TIME SLOT BOOKING SECTION ──────────────────────────────────────── */}
      <section className="py-12 bg-surface">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8">
            <div>
              <p className="eyebrow uppercase">Sessions Available</p>
              <h2 className="text-3xl font-black tracking-tight mt-1">Available Playing Slots</h2>
            </div>
            <p className="text-xs text-muted-foreground mt-2 max-w-md">
              Choose a slot and click <strong className="text-foreground">Reserve Seat</strong> to pre-fill the registration form below. Available seats fluctuate based on players & boards.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {slotStats.map((slot) => {
              const isFull = slot.availableBoards === 0;
              return (
                <div
                  key={slot.id}
                  className={`glass-card p-6 bg-white relative border-2 flex flex-col justify-between gap-5 transition-all duration-300 ${
                    isFull
                      ? "border-rose-500/10 opacity-75 shadow-sm"
                      : "border-white hover:border-black/20 hover:-translate-y-1"
                  }`}
                >
                  <div>
                    {/* Time Header */}
                    <div className="flex items-center justify-between border-b border-border/40 pb-4 mb-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <Clock size={16} className="text-brand-coral" />
                          <span className="font-extrabold text-sm text-black">{slot.start} – {slot.end}</span>
                        </div>
                        <span className="text-[10px] text-muted-foreground mt-1 font-semibold block">
                          {slot.id === "slot_20_22" ? "Special Fee: ₹100 Flat" : "Pass Fee: ₹100"}
                        </span>
                      </div>
                      <span className={`text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full border ${slot.occupancyColor}`}>
                        {slot.occupancyBadge}
                      </span>
                    </div>

                    {/* Stats metrics */}
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <div className="text-[10px] text-muted-foreground uppercase font-semibold">Registered Players</div>
                        <div className="font-black text-black text-lg mt-0.5">{slot.totalPlayers}</div>
                        {slot.residentCount > 0 && (
                          <div className="text-[9px] text-brand-purple mt-0.5 font-bold">
                            (Incl. {slot.residentCount} Resident players)
                          </div>
                        )}
                      </div>
                      <div>
                        <div className="text-[10px] text-muted-foreground uppercase font-semibold">Available Boards</div>
                        <div className="font-black text-black text-lg mt-0.5">{slot.availableBoards}</div>
                        <div className="text-[9px] text-muted-foreground mt-0.5">
                          Out of {activeBoardsCount} active
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Status Indicator & Reserve CTA */}
                  <div className="border-t border-border/40 pt-4 flex items-center justify-between mt-2">
                    <div className="flex items-center gap-1.5">
                      <span className={`h-2.5 w-2.5 rounded-full bg-current ${slot.statusColor}`} />
                      <span className={`text-[10px] font-black uppercase tracking-wider ${slot.statusColor}`}>
                        {slot.slotStatus}
                      </span>
                    </div>

                    <button
                      disabled={isFull}
                      onClick={() => handleReserveClick(slot.id)}
                      className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest border transition-all duration-300 ${
                        isFull
                          ? "bg-muted text-muted-foreground border-transparent cursor-not-allowed"
                          : "bg-black text-white border-black hover:bg-white hover:text-black hover:shadow-md"
                      }`}
                    >
                      Reserve Seat
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── RATING DISTRIBUTION & RESIDENT ASSURANCE ────────────────────────── */}
      <section className="py-16 bg-background">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid md:grid-cols-2 gap-10 items-stretch">
            
            {/* Rating Distribution Card */}
            <div className="glass-3d rounded-3xl p-8 bg-white border border-border">
              <div className="mb-6">
                <p className="eyebrow uppercase">Skill Demographics</p>
                <h3 className="text-2xl font-black tracking-tight mt-1">Active Player Rating Distribution</h3>
                <p className="text-xs text-muted-foreground mt-1">
                  We balance player ELO levels using Resident Club Players so that you always find an opponent of your caliber.
                </p>
              </div>

              {/* Progress bars representing rating spreads */}
              <div className="space-y-5">
                {ratingDistribution.map((group) => (
                  <div key={group.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-bold text-neutral-800">
                      <span>{group.name}</span>
                      <span className="text-muted-foreground">
                        {group.count} {group.count === 1 ? "player" : "players"} ({group.percentage}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full bg-neutral-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${group.percentage}%`,
                          backgroundColor: group.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 pt-6 border-t border-border flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-neutral-100 flex items-center justify-center text-xl shrink-0">📈</div>
                <p className="text-[11px] text-muted-foreground leading-normal">
                  Values represent public attendees registered for {selectedDate} plus resident player rating projections. Personal profiles are kept confidential.
                </p>
              </div>
            </div>

            {/* Resident assurance card - Never Play Alone */}
            <div className="rounded-3xl p-8 bg-black text-white flex flex-col justify-between relative overflow-hidden shadow-2xl">
              <div className="absolute -bottom-16 -right-16 text-[18rem] text-neutral-800/10 pointer-events-none select-none">♔</div>
              
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/10 text-[10px] font-bold uppercase tracking-wider text-brand-coral mb-6">
                  <Flame size={12} className="text-brand-coral animate-pulse" />
                  Visitor Guarantee
                </div>
                
                <h3 className="text-3xl font-black tracking-tight">Never Play Alone</h3>
                
                <p className="mt-5 text-sm text-neutral-300 leading-relaxed font-light">
                  Imperial Chess Club maintains dedicated resident club players during every single session.
                </p>
                <p className="mt-3 text-sm text-neutral-300 leading-relaxed font-light">
                  If fewer than three players register for any time slot, our resident masters step in automatically. This ensures that every visitor, regardless of when they arrive or their rating, has a guaranteed opponent ready to play.
                </p>

                <div className="mt-6 space-y-3">
                  <div className="flex items-center gap-2.5 text-xs font-semibold">
                    <span className="w-5 h-5 rounded-full bg-brand-coral/20 text-brand-coral flex items-center justify-center text-xs">✓</span>
                    Guaranteed Game at any Time Slot
                  </div>
                  <div className="flex items-center gap-2.5 text-xs font-semibold">
                    <span className="w-5 h-5 rounded-full bg-brand-coral/20 text-brand-coral flex items-center justify-center text-xs">✓</span>
                    FIDE Rated & Resident Master Opponents
                  </div>
                  <div className="flex items-center gap-2.5 text-xs font-semibold">
                    <span className="w-5 h-5 rounded-full bg-brand-coral/20 text-brand-coral flex items-center justify-center text-xs">✓</span>
                    No Extra Costs for matchmaking matchmaking
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-white/15 flex items-center gap-3">
                <Coffee className="text-brand-coral shrink-0" size={24} />
                <p className="text-[11px] text-neutral-400 leading-relaxed">
                  First-time visitor? Don't worry. Our club hosts are always available to set up boards, serve refreshments, and coordinate matchmaking pairings.
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ─── RESERVE YOUR SEAT FORM ─────────────────────────────────────────── */}
      <section ref={bookingFormRef} className="py-16 bg-surface border-t border-border">
        <div className="mx-auto max-w-xl px-6">
          <div className="text-center mb-8">
            <p className="eyebrow uppercase">Immediate Confirmation</p>
            <h2 className="text-3xl font-black tracking-tight mt-1">Reserve Your Seat</h2>
            <p className="text-xs text-muted-foreground mt-2">
              Book your seat instantly. We will save a chessboard for you and queue up matchmaking pairing opportunities.
            </p>
          </div>

          {/* Seat confirmation success state */}
          {bookingConfirmation ? (
            <div className="glass-card p-8 bg-white border-2 border-emerald-500/20 text-center animate-in zoom-in-95 duration-300">
              <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto text-emerald-500 text-3xl mb-4">
                ✓
              </div>
              <h3 className="text-xl font-black text-black">Seat Reserved Successfully!</h3>
              <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                Thank you <strong className="text-foreground">{bookingConfirmation.name}</strong>. Your seat is confirmed for:
              </p>

              <div className="my-6 p-4 rounded-2xl bg-surface border border-border text-xs text-left space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Date:</span>
                  <span className="font-bold text-foreground">{bookingConfirmation.date}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Time Slot:</span>
                  <span className="font-bold text-foreground">
                    {timeSlots.find(s => s.id === bookingConfirmation.timeSlotId)?.start} – {timeSlots.find(s => s.id === bookingConfirmation.timeSlotId)?.end}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Rating Group:</span>
                  <span className="font-bold text-foreground">{bookingConfirmation.rating}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Membership:</span>
                  <span className="font-bold text-foreground">{bookingConfirmation.membershipType}</span>
                </div>
              </div>

              {adminSettings.enableWhatsAppSim && (
                <p className="text-[10px] text-emerald-600 bg-emerald-500/5 py-2 px-3 rounded-xl inline-block border border-emerald-500/10">
                  Confirmation SMS/WhatsApp sent successfully to +91 {bookingConfirmation.mobile}.
                </p>
              )}

              <div className="mt-6">
                <button
                  onClick={() => setBookingConfirmation(null)}
                  className="w-full bg-black text-white py-3.5 rounded-2xl font-bold uppercase tracking-wider text-[11px] hover:bg-neutral-800 transition-all duration-300"
                >
                  Book Another Session
                </button>
              </div>
            </div>
          ) : (
            /* Main Booking Form */
            <form onSubmit={handleBookingSubmit} className="glass-card p-8 bg-white space-y-5">
              {/* Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Name</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Rahul Sharma"
                  className="w-full px-4 py-3 rounded-2xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              {/* Mobile Number */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Mobile Number</label>
                <input
                  type="tel"
                  required
                  value={formMobile}
                  onChange={(e) => setFormMobile(e.target.value)}
                  placeholder="e.g. 9876543210"
                  className="w-full px-4 py-3 rounded-2xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              {/* Rating Dropdown */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Chess Rating / Strength</label>
                <select
                  value={formRating}
                  onChange={(e) => setFormRating(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="Beginner (Under 800)">Beginner (Under 800)</option>
                  <option value="800–1200">800–1200</option>
                  <option value="1200–1600">1200–1600</option>
                  <option value="1600–2000">1600–2000</option>
                  <option value="2000+">2000+</option>
                </select>
              </div>

              {/* Preferred Date Selector */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Preferred Date</label>
                <select
                  value={formDate}
                  onChange={(e) => setFormDate(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {calendarDays.map((d) => (
                    <option key={d.dateString} value={d.dateString}>
                      {d.dayName} {d.dayNum} {d.month} {d.isToday ? "(Today)" : ""}
                    </option>
                  ))}
                </select>
              </div>

              {/* Preferred Time Slot */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Preferred Time Slot</label>
                <select
                  value={formSlot}
                  onChange={(e) => setFormSlot(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {timeSlots.map((slot) => (
                    <option key={slot.id} value={slot.id}>
                      {slot.start} – {slot.end}
                    </option>
                  ))}
                </select>
              </div>

              {/* Membership Type */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Membership Type</label>
                <select
                  value={formMembership}
                  onChange={(e) => setFormMembership(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="Hourly Pass">Hourly Pass (₹100 / session)</option>
                  <option value="Monthly Membership">Monthly Membership (₹4,000 / month)</option>
                </select>
              </div>

              {/* Submit */}
              <button
                type="submit"
                className="w-full bg-black text-white py-4 rounded-2xl font-bold uppercase tracking-wider text-[11px] shadow-lg shadow-black/10 hover:bg-neutral-800 transition-all duration-300"
              >
                Reserve My Seat
              </button>
            </form>
          )}
        </div>
      </section>

      {/* ─── MEMBERSHIP PLANS SECTION ────────────────────────────────────────── */}
      <section id="pricing" className="py-20 bg-background border-t border-border">
        <div className="mx-auto max-w-6xl px-6">
          <div className="text-center max-w-xl mx-auto mb-16">
            <p className="eyebrow uppercase">Simple Pricing</p>
            <h2 className="text-4xl font-black tracking-tight mt-1">Club Membership Plans</h2>
            <p className="text-xs text-muted-foreground mt-2">
              Select the plan that fits your playing rhythm. From casual visits to competitive prep.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            
            {/* Hourly Pass */}
            <div className="glass-card p-8 bg-white border border-border flex flex-col justify-between gap-6 hover:shadow-2xl transition-all duration-300">
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Casual Play</p>
                <h3 className="text-2xl font-black mt-2">Hourly Pass</h3>
                <p className="text-xs text-muted-foreground mt-1">Ideal for walk-ins and trial sessions.</p>
                
                <div className="text-3xl font-black mt-6 text-black">₹100 <span className="text-xs font-normal text-muted-foreground">/ session</span></div>
                
                <ul className="mt-8 space-y-4 text-xs">
                  <li className="flex items-center gap-2">
                    <span className="text-emerald-500 font-bold">✓</span> Unlimited games during booked session
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-emerald-500 font-bold">✓</span> Opponent matchmaking pairing
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-emerald-500 font-bold">✓</span> Special ₹100 rate for 8-10 PM slot
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-emerald-500 font-bold">✓</span> Free tea/coffee & high-speed Wi-Fi
                  </li>
                </ul>
              </div>
              
              <button
                onClick={() => {
                  setFormMembership("Hourly Pass");
                  if (bookingFormRef.current) bookingFormRef.current.scrollIntoView({ behavior: "smooth" });
                }}
                className="w-full py-3.5 border border-black hover:bg-black hover:text-white rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all duration-300"
              >
                Select Hourly
              </button>
            </div>

            {/* Monthly Membership */}
            <div className="bg-neutral-950 text-white border-2 border-brand-coral p-8 rounded-[1.75rem] flex flex-col justify-between gap-6 hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 relative shadow-2xl">
              <span className="absolute top-4 right-4 bg-brand-coral text-white text-[8px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full">Popular</span>
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-brand-coral">Active Player</p>
                <h3 className="text-2xl font-black mt-2 text-white">Monthly</h3>
                <p className="text-xs text-neutral-400 mt-1">Perfect for regular players & students.</p>
                
                <div className="text-3xl font-black mt-6 text-white">₹4,000 <span className="text-xs font-normal text-neutral-400">/ month</span></div>
                
                <ul className="mt-8 space-y-4 text-xs">
                  <li className="flex items-center gap-2 text-neutral-200">
                    <span className="text-brand-coral font-bold">✓</span> Unlimited access during club hours
                  </li>
                  <li className="flex items-center gap-2 text-neutral-200">
                    <span className="text-brand-coral font-bold">✓</span> Free entry to weekly blitz nights
                  </li>
                  <li className="flex items-center gap-2 text-neutral-200">
                    <span className="text-brand-coral font-bold">✓</span> Personal ELO tracking & match stats
                  </li>
                  <li className="flex items-center gap-2 text-neutral-200">
                    <span className="text-brand-coral font-bold">✓</span> Priority time slot reservations
                  </li>
                </ul>
              </div>
              
              <button
                onClick={() => {
                  setFormMembership("Monthly Membership");
                  if (bookingFormRef.current) bookingFormRef.current.scrollIntoView({ behavior: "smooth" });
                }}
                className="w-full py-3.5 bg-cta-gradient text-white rounded-xl text-[10px] font-bold uppercase tracking-widest shadow-md transition-all duration-300 hover:opacity-95"
              >
                Get Monthly Pass
              </button>
            </div>

          </div>
        </div>
      </section>

      {/* ─── UPCOMING EVENTS & COMMUNITY ─────────────────────────────────────── */}
      <section className="py-20 bg-surface/50 border-t border-border">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid md:grid-cols-3 gap-10">
            
            {/* Events Column */}
            <div className="md:col-span-2 space-y-6">
              <div>
                <p className="eyebrow uppercase">Happening Soon</p>
                <h3 className="text-3xl font-black tracking-tight mt-1">Upcoming Events</h3>
              </div>

              <div className="space-y-4">
                {upcomingEvents.slice(0, 4).map((ev) => {
                  const isMock = ev.id.startsWith("mock_");
                  const dateObj = new Date(ev.start_date);
                  const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
                  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
                  
                  const dateLabel = `${weekdays[dateObj.getDay()]}, ${months[dateObj.getMonth()]} ${dateObj.getDate()}`;
                  const timeLabel = ev.start_time ? ` at ${ev.start_time}` : "";
                  const feeLabel = ev.entry_fee > 0 ? ` · Entry Fee: ₹${ev.entry_fee}` : " · Free Entry";
                  const metaLabel = `${dateLabel}${timeLabel}${feeLabel}`;

                  return (
                    <div key={ev.id} className="flex items-center justify-between p-4 bg-white rounded-2xl border border-border hover:shadow-md transition-all duration-200">
                      <div>
                        <h4 className="text-sm font-bold text-black">{ev.name}</h4>
                        <p className="text-[11px] text-muted-foreground mt-0.5">{metaLabel}</p>
                      </div>
                      <Link
                        to={isMock ? "/tournaments" : `/tournaments/${ev.id}/register`}
                        className="px-4 py-2 bg-neutral-100 hover:bg-black hover:text-white rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all duration-200 inline-block text-center"
                      >
                        Register
                      </Link>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Community Stats Column */}
            <div className="space-y-6">
              <div>
                <p className="eyebrow uppercase">Club Figures</p>
                <h3 className="text-3xl font-black tracking-tight mt-1">Community</h3>
              </div>

              <div className="bg-black text-white p-6 rounded-3xl space-y-6 shadow-xl relative overflow-hidden">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-9xl text-neutral-800/10 pointer-events-none select-none">♟</div>
                <div className="grid grid-cols-2 gap-4 relative z-10">
                  <div>
                    <div className="text-[10px] text-brand-coral font-bold uppercase tracking-wider">Total Members</div>
                    <div className="text-2xl font-black mt-1">150+</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-brand-coral font-bold uppercase tracking-wider">Games Played</div>
                    <div className="text-2xl font-black mt-1">1.2K+</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-brand-coral font-bold uppercase tracking-wider">FIDE Rated</div>
                    <div className="text-2xl font-black mt-1">32</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-brand-coral font-bold uppercase tracking-wider">Monthly Guests</div>
                    <div className="text-2xl font-black mt-1">200+</div>
                  </div>
                </div>

                <div className="border-t border-white/10 pt-4 text-[11px] text-neutral-400 leading-normal relative z-10">
                  Our community in Vasai is growing rapidly. From kids just learning the rules to seasoned players with official FIDE ELO ratings.
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ─── ADMIN PANEL (PIN-UNLOCKED BOX) ─────────────────────────────────── */}
      <section ref={adminPanelRef} className="py-16 bg-zinc-900 text-white border-t border-zinc-800">
        <div className="mx-auto max-w-7xl px-6">
          {!isAdminUnlocked ? (
            /* PIN Gate */
            <div className="max-w-md mx-auto text-center py-8 space-y-6">
              <Lock className="text-brand-coral mx-auto" size={32} />
              <div>
                <h3 className="text-2xl font-black tracking-tight">Admin Dashboard Gate</h3>
                <p className="text-xs text-neutral-400 mt-2">
                  Unlock to configure slots, board maintenance lists, walk-in players, and view live statistics.
                </p>
                <p className="text-[10px] text-neutral-500 mt-1 font-bold">Use PIN: <span className="text-brand-coral">1234</span> for demonstration.</p>
              </div>

              <form onSubmit={handleAdminUnlock} className="flex gap-2">
                <input
                  type="password"
                  value={adminPasswordInput}
                  onChange={(e) => setAdminPasswordInput(e.target.value)}
                  placeholder="Enter PIN (e.g. 1234)"
                  className="flex-1 bg-zinc-800 border border-zinc-700 rounded-2xl px-4 py-3 text-sm text-white focus:outline-none focus:border-brand-coral"
                />
                <button
                  type="submit"
                  className="bg-brand-coral hover:bg-brand-coral/95 px-6 py-3 rounded-2xl font-bold uppercase tracking-wider text-[11px] transition-all"
                >
                  Unlock
                </button>
              </form>
              {showAdminUnlockError && (
                <p className="text-xs text-rose-400 mt-2">✕ Incorrect PIN. Please enter "1234".</p>
              )}
            </div>
          ) : (
            /* Unlocked Admin Workspace */
            <div className="space-y-12 animate-in fade-in duration-500">
              
              {/* Header */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-zinc-800 pb-6">
                <div className="flex items-center gap-3">
                  <Unlock className="text-emerald-400" size={24} />
                  <div>
                    <h3 className="text-2xl font-black tracking-tight">ICW Club Console (Admin)</h3>
                    <p className="text-xs text-neutral-400 mt-0.5">Real-time control center for Imperial Chess World Club.</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsAdminUnlocked(false)}
                  className="px-4 py-2 border border-zinc-800 hover:bg-zinc-800 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all"
                >
                  Lock Panel
                </button>
              </div>

              {/* Grid 1: settings configurator & stats */}
              <div className="grid lg:grid-cols-3 gap-8">
                
                {/* Configuration parameters */}
                <div className="bg-zinc-950 p-6 rounded-3xl border border-zinc-800 space-y-6">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-brand-coral border-b border-zinc-800 pb-2">Session Parameters</h4>
                  
                  {/* Total Board Inventory slider */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-neutral-300 flex justify-between">
                      <span>Total Board Inventory</span>
                      <span className="font-extrabold text-white">{adminSettings.totalBoards} Boards</span>
                    </label>
                    <input
                      type="range"
                      min="1"
                      max="30"
                      value={adminSettings.totalBoards}
                      onChange={(e) => handleTotalBoardsChange(parseInt(e.target.value))}
                      className="w-full accent-brand-coral bg-zinc-800 h-1.5 rounded-full appearance-none cursor-pointer"
                    />
                  </div>

                  {/* Resident Players Limit slider */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-neutral-300 flex justify-between">
                      <span>Min Resident Players / Slot</span>
                      <span className="font-extrabold text-white">{adminSettings.minResidentPlayers} Players</span>
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="8"
                      value={adminSettings.minResidentPlayers}
                      onChange={(e) => handleMinResidentChange(parseInt(e.target.value))}
                      className="w-full accent-brand-coral bg-zinc-800 h-1.5 rounded-full appearance-none cursor-pointer"
                    />
                  </div>

                  {/* Board maintenance status */}
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-neutral-300 block mb-2">Enable/Disable Boards (Maintenance)</span>
                    <div className="grid grid-cols-5 gap-1.5">
                      {Array.from({ length: adminSettings.totalBoards }).map((_, idx) => {
                        const boardNum = idx + 1;
                        const isDisabled = adminSettings.disabledBoards.includes(boardNum);
                        return (
                          <button
                            key={boardNum}
                            onClick={() => toggleBoardStatus(boardNum)}
                            className={`py-1.5 text-center text-xs font-black rounded-lg transition-all ${
                              isDisabled
                                ? "bg-rose-500/20 text-rose-400 border border-rose-500/30"
                                : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20"
                            }`}
                            title={isDisabled ? "Disabled (Maintenance)" : "Active"}
                          >
                            #{boardNum}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* WhatsApp simulator config */}
                  <div className="flex items-center justify-between pt-2 border-t border-zinc-800">
                    <span className="text-xs font-semibold text-neutral-300">WhatsApp Notification Simulation</span>
                    <input
                      type="checkbox"
                      checked={adminSettings.enableWhatsAppSim}
                      onChange={(e) => setAdminSettings(prev => ({ ...prev, enableWhatsAppSim: e.target.checked }))}
                      className="w-4 h-4 rounded text-brand-coral accent-brand-coral focus:ring-0 focus:ring-offset-0 bg-zinc-800 border-zinc-700"
                    />
                  </div>
                </div>

                {/* Recharts dynamic charts (Real-time analytics) */}
                <div className="lg:col-span-2 bg-zinc-950 p-6 rounded-3xl border border-zinc-800 space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-brand-coral border-b border-zinc-800 pb-2">Real-time Analytics</h4>
                  
                  <div className="grid sm:grid-cols-2 gap-4">
                    {/* Graph 1: Weekly bookings spread */}
                    <div className="space-y-2">
                      <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wide">Weekly Bookings Attendance Projection</span>
                      <div className="h-48">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={dailyStatsGraphData}>
                            <XAxis dataKey="name" stroke="#888888" fontSize={9} tickLine={false} axisLine={false} />
                            <YAxis stroke="#888888" fontSize={9} tickLine={false} axisLine={false} />
                            <ChartTooltip contentStyle={{ background: "#18181b", border: "1px solid #27272a" }} />
                            <Bar dataKey="Players" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Graph 2: Slot density graph */}
                    <div className="space-y-2">
                      <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wide">Peak Times Analysis ({selectedDate})</span>
                      <div className="h-48">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={peakTimeGraphData}>
                            <XAxis dataKey="slot" stroke="#888888" fontSize={8} tickLine={false} axisLine={false} />
                            <YAxis stroke="#888888" fontSize={9} tickLine={false} axisLine={false} />
                            <ChartTooltip contentStyle={{ background: "#18181b", border: "1px solid #27272a" }} />
                            <Area type="monotone" dataKey="Players" stroke="#fbbf24" fill="rgba(251, 191, 36, 0.15)" strokeWidth={2} />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>
                </div>

              </div>

              {/* Grid 2: Custom slots configurator & Walk-in registry */}
              <div className="grid lg:grid-cols-3 gap-8">
                
                {/* Custom Slot Creator */}
                <div className="bg-zinc-950 p-6 rounded-3xl border border-zinc-800 space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-brand-coral border-b border-zinc-800 pb-2">Slot Manager</h4>
                  
                  {/* Slots list */}
                  <div className="max-h-40 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                    {timeSlots.map((slot) => (
                      <div key={slot.id} className="flex items-center justify-between p-2.5 bg-zinc-900 border border-zinc-800 rounded-xl">
                        <span className="text-xs font-bold">{slot.start} – {slot.end}</span>
                        <button
                          onClick={() => handleDeleteSlot(slot.id)}
                          className="text-zinc-500 hover:text-rose-400 transition-colors p-1"
                          title="Delete slot"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Add Slot Form */}
                  <form onSubmit={handleCreateSlot} className="space-y-3 pt-3 border-t border-zinc-800">
                    <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wide block">Create Custom Slot</span>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        required
                        value={newSlotStart}
                        onChange={(e) => setNewSlotStart(e.target.value)}
                        placeholder="Start e.g. 09:00 AM"
                        className="bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white placeholder:text-zinc-600 focus:outline-none"
                      />
                      <input
                        type="text"
                        required
                        value={newSlotEnd}
                        onChange={(e) => setNewSlotEnd(e.target.value)}
                        placeholder="End e.g. 10:00 AM"
                        className="bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white placeholder:text-zinc-600 focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full bg-zinc-800 hover:bg-zinc-700 py-2.5 rounded-xl font-bold uppercase tracking-wider text-[9px] flex items-center justify-center gap-1.5"
                    >
                      <Plus size={12} /> Add Playing Slot
                    </button>
                  </form>
                </div>

                {/* Add Walk-in player form */}
                <div className="lg:col-span-2 bg-zinc-950 p-6 rounded-3xl border border-zinc-800 space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-brand-coral border-b border-zinc-800 pb-2">Walk-In Registry</h4>
                  
                  <form onSubmit={handleAddWalkin} className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wide">Player Name</label>
                      <input
                        type="text"
                        required
                        value={walkinName}
                        onChange={(e) => setWalkinName(e.target.value)}
                        placeholder="e.g. Walk-in Guest"
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-brand-coral"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wide">Mobile (Optional)</label>
                      <input
                        type="tel"
                        value={walkinMobile}
                        onChange={(e) => setWalkinMobile(e.target.value)}
                        placeholder="e.g. 9800000000"
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-brand-coral"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wide">Chess Rating / ELO</label>
                      <select
                        value={walkinRating}
                        onChange={(e) => setWalkinRating(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-brand-coral"
                      >
                        <option value="Beginner (Under 800)">Beginner (Under 800)</option>
                        <option value="800–1200">800–1200</option>
                        <option value="1200–1600">1200–1600</option>
                        <option value="1600–2000">1600–2000</option>
                        <option value="2000+">2000+</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wide">Assign Playing Slot</label>
                      <select
                        value={walkinSlot}
                        onChange={(e) => setWalkinSlot(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-brand-coral"
                      >
                        {timeSlots.map((slot) => (
                          <option key={slot.id} value={slot.id}>
                            {slot.start} – {slot.end}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-2 pt-2">
                      <button
                        type="submit"
                        className="w-full bg-brand-coral hover:bg-brand-coral/95 py-3 rounded-xl font-bold uppercase tracking-wider text-[10px] flex items-center justify-center gap-1.5 shadow-md"
                      >
                        <Plus size={14} /> Register Walk-In Player
                      </button>
                    </div>
                  </form>
                </div>

              </div>

              {/* Booking ledger & table list */}
              <div className="bg-zinc-950 p-6 rounded-3xl border border-zinc-800 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-3">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-brand-coral">Booking Database Ledger</h4>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={handleExportCSV}
                      className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-xl text-[9px] font-bold uppercase tracking-widest flex items-center gap-1.5 transition-all"
                    >
                      <Download size={12} /> Export Attendance (CSV)
                    </button>
                  </div>
                </div>

                {/* Ledger Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-zinc-800 text-zinc-500 font-bold uppercase tracking-wider">
                        <th className="py-3 px-4">Player</th>
                        <th className="py-3 px-4">Mobile</th>
                        <th className="py-3 px-4">Rating</th>
                        <th className="py-3 px-4">Slot</th>
                        <th className="py-3 px-4">Plan</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-900">
                      {bookings
                        .filter(b => b.date === selectedDate)
                        .map((b) => {
                          const slot = timeSlots.find(s => s.id === b.timeSlotId);
                          const slotLabel = slot ? `${slot.start} – ${slot.end}` : b.timeSlotId;
                          return (
                            <tr key={b.id} className="hover:bg-zinc-900/50">
                              <td className="py-3 px-4 font-bold flex items-center gap-1.5">
                                {b.name}
                                {b.isWalkIn && <span className="text-[7px] font-black bg-cyan-500/10 text-cyan-400 px-1 py-0.5 rounded border border-cyan-500/20 uppercase tracking-widest">Walkin</span>}
                              </td>
                              <td className="py-3 px-4 text-zinc-400">{b.mobile}</td>
                              <td className="py-3 px-4 text-zinc-300">{b.rating}</td>
                              <td className="py-3 px-4 text-zinc-300 font-semibold">{slotLabel}</td>
                              <td className="py-3 px-4 text-zinc-400">{b.membershipType}</td>
                              <td className="py-3 px-4">
                                <span className={`inline-block px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest ${
                                  b.status === "approved"
                                    ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                    : b.status === "pending"
                                    ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                                    : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                                }`}>
                                  {b.status}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                                {b.status === "pending" && (
                                  <button
                                    onClick={() => handleApproveBooking(b.id)}
                                    className="px-2 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 rounded font-bold uppercase text-[9px] tracking-wider"
                                  >
                                    Approve
                                  </button>
                                )}
                                <button
                                  onClick={() => startMoveBooking(b)}
                                  className="px-2 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded font-bold uppercase text-[9px] tracking-wider"
                                >
                                  Move
                                </button>
                                {b.status !== "cancelled" && (
                                  <button
                                    onClick={() => handleCancelBooking(b.id)}
                                    className="px-2 py-1 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded font-bold uppercase text-[9px] tracking-wider"
                                  >
                                    Cancel
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      {bookings.filter(b => b.date === selectedDate).length === 0 && (
                        <tr>
                          <td colSpan={7} className="text-center py-10 text-zinc-500 text-xs">
                            No active registrations found for this date.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Move Reschedule Dialog Overlay */}
                {movingBooking && (
                  <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[999] flex items-center justify-center p-4">
                    <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-6 max-w-md w-full space-y-4">
                      <div>
                        <h4 className="text-sm font-black text-white">Reschedule Booking</h4>
                        <p className="text-[10px] text-zinc-400 mt-1">Move player <strong className="text-white">{movingBooking.name}</strong> to a different slot.</p>
                      </div>

                      <div className="space-y-3">
                        {/* New Date */}
                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">New Date</label>
                          <select
                            value={moveToDate}
                            onChange={(e) => setMoveToDate(e.target.value)}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none"
                          >
                            {calendarDays.map((d) => (
                              <option key={d.dateString} value={d.dateString}>
                                {d.dayName} {d.dayNum} {d.month}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* New Slot */}
                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">New Playing Slot</label>
                          <select
                            value={moveToSlot}
                            onChange={(e) => setMoveToSlot(e.target.value)}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none"
                          >
                            {timeSlots.map((slot) => (
                              <option key={slot.id} value={slot.id}>
                                {slot.start} – {slot.end}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="flex gap-2 pt-2">
                        <button
                          onClick={() => setMovingBooking(null)}
                          className="flex-1 py-3 border border-zinc-800 hover:bg-zinc-900 rounded-xl font-bold uppercase tracking-wider text-[9px]"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={confirmMoveBooking}
                          className="flex-1 py-3 bg-brand-coral hover:bg-brand-coral/90 rounded-xl font-bold uppercase tracking-wider text-[9px]"
                        >
                          Save Changes
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Future-Ready Architecture Walkthrough Section */}
              <div className="bg-zinc-950 p-6 rounded-3xl border border-zinc-800 space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-widest text-zinc-400 flex items-center gap-1.5">
                  <Info size={14} className="text-brand-coral" /> Future-Ready SaaS Architecture Preview
                </h4>
                <p className="text-[11px] text-neutral-400 leading-relaxed font-light">
                  This system is configured to support future enterprise-level enhancements out-of-the-box. Developers can integrate the following modular features:
                </p>
                <div className="grid md:grid-cols-3 gap-4 text-xs font-light">
                  <div className="p-4 bg-zinc-900/50 rounded-2xl border border-zinc-900">
                    <strong className="text-white block font-bold mb-1">💳 Razorpay / Stripe Payments</strong>
                    Hooks can be added to the seat submit handler to trigger checkout events before booking is pushed to state.
                  </div>
                  <div className="p-4 bg-zinc-900/50 rounded-2xl border border-zinc-900">
                    <strong className="text-white block font-bold mb-1">📈 Elo Matchmaking Pairings</strong>
                    Rating distribution matrices can pair players inside the same slot automatically using an Elo distance formula.
                  </div>
                  <div className="p-4 bg-zinc-900/50 rounded-2xl border border-zinc-900">
                    <strong className="text-white block font-bold mb-1">📱 QR Code Check-In</strong>
                    The booking confirmation schema can generate a mock QR token, which walk-in terminals scan to verify and check-in.
                  </div>
                </div>
              </div>

            </div>
          )}
        </div>
      </section>

      {/* Floating Action Button to toggle Admin Mode (Unlocked login drawer) */}
      <div className="fixed bottom-6 left-6 z-[200]">
        {!isAdminMode ? (
          <button
            onClick={() => {
              setIsAdminMode(true);
              if (adminPanelRef.current) {
                setTimeout(() => {
                  adminPanelRef.current?.scrollIntoView({ behavior: "smooth" });
                }, 100);
              }
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white border border-border shadow-2xl text-xs font-bold uppercase tracking-widest text-black hover:bg-neutral-100 transition-all hover:scale-[1.03]"
          >
            <Settings size={14} className="animate-spin-slow text-brand-coral" />
            Enter Admin Mode
          </button>
        ) : (
          <button
            onClick={() => {
              setIsAdminMode(false);
              setIsAdminUnlocked(false);
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-neutral-900 text-white shadow-2xl text-xs font-bold uppercase tracking-widest hover:bg-neutral-800 transition-all"
          >
            <Lock size={14} />
            Exit Admin Mode
          </button>
        )}
      </div>

      <Footer />
    </main>
  );
}
