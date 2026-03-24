import { useState, useEffect, useCallback, useRef } from "react";
import {
  LayoutDashboard, BookOpen, ShoppingCart, TrendingUp, ChevronDown, ChevronRight,
  Search, Bell, User, Menu, Plus, Filter, Download, MoreHorizontal, ArrowUpRight,
  ArrowDownRight, CheckCircle, Clock, AlertCircle, Package, FileText, Users,
  BarChart2, CreditCard, Truck, Receipt, Building2, DollarSign, RefreshCw, Eye,
  Edit2, ChevronLeft, LogOut, Settings, Lock, Unlock, Globe, Layers, Target,
  Warehouse, GitBranch, Scale, AlertTriangle, CheckSquare, XCircle, Banknote,
  TrendingDown, Box, RotateCcw, Send, Clipboard, Tag, Activity, Shield, Database, Hash,
  Trash2, Save, Printer, Mail, ArrowLeft, X, PlusCircle, MinusCircle, Upload,
  CalendarDays, Building, Phone, MapPin, Star, ExternalLink, Copy, MoreVertical,
  ChevronUp, Paperclip, MessageSquare, History, Zap, BadgeCheck, ChevronsRight
} from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, ComposedChart
} from "recharts";

// ─── CONFIG ───────────────────────────────────────────────────────────────────
const mockDelay = (data, ms = 280) => new Promise(r => setTimeout(() => r({ data }), ms));
const fmt = (n, curr = "SGD") => new Intl.NumberFormat("en-SG", { style: "currency", currency: curr, maximumFractionDigits: 0 }).format(n);
const fmtN = (n) => new Intl.NumberFormat("en-SG", { maximumFractionDigits: 2 }).format(n);
const fmtDate = (d) => d ? new Date(d).toLocaleDateString("en-SG", { day: "2-digit", month: "short", year: "numeric" }) : "–";

const FISCAL_PERIODS = [
  { id: 1, label: "Period 1 (Jan)", locked: true }, { id: 2, label: "Period 2 (Feb)", locked: true },
  { id: 3, label: "Period 3 (Mar)", locked: true }, { id: 4, label: "Period 4 (Apr)", locked: true },
  { id: 5, label: "Period 5 (May)", locked: true }, { id: 6, label: "Period 6 (Jun)", locked: true },
  { id: 7, label: "Period 7 (Jul)", locked: false }, { id: 8, label: "Period 8 (Aug)", locked: false },
  { id: 9, label: "Period 9 (Sep)", locked: false }, { id: 10, label: "Period 10 (Oct)", locked: false },
  { id: 11, label: "Period 11 (Nov)", locked: false }, { id: 12, label: "Period 12 (Dec)", locked: false },
];

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
const M = {
  kpis: { revenue: 12847500, expenses: 9234000, outstanding: 1489200, orders: 1342 },
  chart: [
    { month: "Jan", revenue: 820000, expenses: 655000, budget: 900000 },
    { month: "Feb", revenue: 928000, expenses: 762000, budget: 900000 },
    { month: "Mar", revenue: 1045000, expenses: 870000, budget: 1000000 },
    { month: "Apr", revenue: 962000, expenses: 795000, budget: 1000000 },
    { month: "May", revenue: 1118000, expenses: 904000, budget: 1100000 },
    { month: "Jun", revenue: 1222000, expenses: 918000, budget: 1100000 },
    { month: "Jul", revenue: 1312000, expenses: 996000, budget: 1200000 },
  ],
  glEntries: [
    { id: "1000838", docType: "SA", period: "P7/2024", date: "2024-07-10", description: "Monthly payroll disbursement", costCenter: "CC-HR-01", currency: "SGD", debit: 185000, credit: 185000, status: "Posted",
      lines: [
        { no: 1, account: "6100", accountName: "Salaries & Wages", costCenter: "CC-HR-01", text: "July 2024 payroll", debit: 185000, credit: 0 },
        { no: 2, account: "2100", accountName: "Salary Payable", costCenter: "", text: "July 2024 payroll clearing", debit: 0, credit: 185000 },
      ]
    },
    { id: "1000839", docType: "KZ", period: "P7/2024", date: "2024-07-09", description: "Vendor payment – Acme Supplies", costCenter: "CC-OPS-02", currency: "SGD", debit: 42500, credit: 42500, status: "Posted",
      lines: [
        { no: 1, account: "2000", accountName: "Accounts Payable", costCenter: "", text: "Vendor Acme Supplies", debit: 42500, credit: 0 },
        { no: 2, account: "1010", accountName: "DBS Business Account", costCenter: "", text: "Bank payment", debit: 0, credit: 42500 },
      ]
    },
    { id: "1000840", docType: "DZ", period: "P7/2024", date: "2024-07-08", description: "Customer receipt – PT Maju Jaya", costCenter: "CC-SAL-01", currency: "SGD", debit: 78000, credit: 78000, status: "Posted",
      lines: [
        { no: 1, account: "1010", accountName: "DBS Business Account", costCenter: "", text: "Customer payment received", debit: 78000, credit: 0 },
        { no: 2, account: "1100", accountName: "Accounts Receivable", costCenter: "", text: "PT Maju Jaya – INV 8000068", debit: 0, credit: 78000 },
      ]
    },
    { id: "1000841", docType: "AF", period: "P7/2024", date: "2024-07-07", description: "Depreciation run – Q3 assets", costCenter: "CC-ADM-01", currency: "SGD", debit: 18400, credit: 18400, status: "Posted",
      lines: [
        { no: 1, account: "6200", accountName: "Depreciation Expense", costCenter: "CC-ADM-01", text: "Q3 2024 depreciation", debit: 18400, credit: 0 },
        { no: 2, account: "1500", accountName: "Accumulated Depreciation", costCenter: "", text: "Q3 2024 depreciation", debit: 0, credit: 18400 },
      ]
    },
    { id: "DRAFT-01", docType: "AA", period: "P7/2024", date: "2024-07-11", description: "IT capex – server upgrade", costCenter: "CC-IT-01", currency: "USD", debit: 68000, credit: 68000, status: "Draft",
      lines: [
        { no: 1, account: "1400", accountName: "Fixed Assets – IT Equipment", costCenter: "CC-IT-01", text: "Server infrastructure upgrade", debit: 68000, credit: 0 },
        { no: 2, account: "2000", accountName: "Accounts Payable", costCenter: "", text: "TechCore Systems", debit: 0, credit: 68000 },
      ]
    },
  ],
  ap: [
    { id: "2000338", vendor: "Acme Supplies Pte Ltd", invoice: "ACM-2024-889", amount: 42500, currency: "SGD", due: "2024-07-15", aging: 18, paymentTerm: "Net 30", approvalStatus: "Approved", status: "Overdue" },
    { id: "2000339", vendor: "TechCore Systems", invoice: "TC-88234", amount: 128000, currency: "SGD", due: "2024-07-22", aging: 8, paymentTerm: "Net 45", approvalStatus: "Approved", status: "Due soon" },
    { id: "2000340", vendor: "Global Logistics Co", invoice: "GL-2024-332", amount: 18500, currency: "USD", due: "2024-08-01", aging: -12, paymentTerm: "Net 60", approvalStatus: "Pending", status: "Pending" },
    { id: "2000341", vendor: "Industrial Parts Ltd", invoice: "IPL-4421", amount: 76300, currency: "SGD", due: "2024-07-10", aging: 23, paymentTerm: "Net 30", approvalStatus: "Approved", status: "Overdue" },
  ],
  ar: [
    { id: "3000217", customer: "PT Maju Jaya", invoice: "8000068", amount: 78000, currency: "SGD", due: "2024-07-08", aging: 25, creditLimit: 500000, creditUsed: 312000, status: "Overdue" },
    { id: "3000218", customer: "Sunrise Trading Co", invoice: "8000069", amount: 145000, currency: "SGD", due: "2024-07-20", aging: 5, creditLimit: 300000, creditUsed: 145000, status: "Due soon" },
    { id: "3000219", customer: "Metro Construction Grp", invoice: "8000070", amount: 220000, currency: "SGD", due: "2024-08-05", aging: -15, creditLimit: 1000000, creditUsed: 220000, status: "Current" },
  ],
  assets: [
    { id: "A-0001", description: "Office Building – Tanjong Pagar", class: "Real Estate", acquisitionDate: "2018-01-15", cost: 4200000, accumDepr: 756000, netBook: 3444000, deprRate: 3, usefulLife: 33, status: "Active" },
    { id: "A-0002", description: "Manufacturing Equipment Line A", class: "Machinery", acquisitionDate: "2021-06-01", cost: 850000, accumDepr: 382500, netBook: 467500, deprRate: 15, usefulLife: 7, status: "Active" },
    { id: "A-0003", description: "Server & IT Infrastructure", class: "IT Equipment", acquisitionDate: "2022-03-10", cost: 280000, accumDepr: 168000, netBook: 112000, deprRate: 33, usefulLife: 3, status: "Active" },
    { id: "A-0004", description: "Fleet – Delivery Vehicles (x4)", class: "Vehicles", acquisitionDate: "2020-09-01", cost: 560000, accumDepr: 392000, netBook: 168000, deprRate: 20, usefulLife: 5, status: "Active" },
    { id: "A-0005", description: "Factory Forklift x2", class: "Machinery", acquisitionDate: "2019-11-15", cost: 95000, accumDepr: 85500, netBook: 9500, deprRate: 20, usefulLife: 5, status: "Fully depreciated" },
  ],
  bankRecon: [
    { id: "BR-001", bank: "DBS Business – 0182", date: "2024-07-10", description: "Customer payment – Metro Construction", bankAmt: 110000, glAmt: 110000, ref: "3000218", status: "Matched" },
    { id: "BR-002", bank: "DBS Business – 0182", date: "2024-07-09", description: "Payroll disbursement", bankAmt: 185000, glAmt: 185000, ref: "1000838", status: "Matched" },
    { id: "BR-003", bank: "DBS Business – 0182", date: "2024-07-08", description: "Vendor payment – IPL-4421", bankAmt: 76300, glAmt: 0, ref: "", status: "Unmatched" },
    { id: "BR-004", bank: "DBS Business – 0182", date: "2024-07-07", description: "Bank charges – July", bankAmt: 420, glAmt: 420, ref: "1000843", status: "Matched" },
    { id: "BR-005", bank: "OCBC SGD – 4421", date: "2024-07-06", description: "FX transfer – USD funds", bankAmt: 25000, glAmt: 25000, ref: "1000842", status: "Matched" },
    { id: "BR-006", bank: "OCBC SGD – 4421", date: "2024-07-03", description: "Interest income", bankAmt: 1840, glAmt: 0, ref: "", status: "Unmatched" },
  ],
  costCenters: [
    { id: "CC-HR-01", name: "Human Resources", dept: "Corporate", manager: "Lim Wei Ling", budget: 2800000, actual: 1680000, committed: 420000, remaining: 700000, status: "On track" },
    { id: "CC-OPS-02", name: "Operations", dept: "Operations", manager: "Ahmad Razak", budget: 4200000, actual: 2940000, committed: 630000, remaining: 630000, status: "Warning" },
    { id: "CC-SAL-01", name: "Sales & Marketing", dept: "Commercial", manager: "Priya Nair", budget: 1800000, actual: 1008000, committed: 180000, remaining: 612000, status: "On track" },
    { id: "CC-FIN-01", name: "Finance & Accounting", dept: "Corporate", manager: "Chen Mei", budget: 950000, actual: 551000, committed: 95000, remaining: 304000, status: "On track" },
    { id: "CC-IT-01", name: "Information Technology", dept: "Corporate", manager: "James Tan", budget: 1200000, actual: 1080000, committed: 200000, remaining: -80000, status: "Overspent" },
    { id: "CC-ADM-01", name: "Administration", dept: "Corporate", manager: "Sarah Chua", budget: 600000, actual: 354000, committed: 60000, remaining: 186000, status: "On track" },
  ],
  profitCenters: [
    { id: "PC-MANUF", name: "Manufacturing", revenue: 5840000, cogs: 3800000, grossProfit: 2040000, opex: 920000, ebit: 1120000, margin: 19.2 },
    { id: "PC-TRADE", name: "Trading & Distribution", revenue: 4220000, cogs: 3040000, grossProfit: 1180000, opex: 580000, ebit: 600000, margin: 14.2 },
    { id: "PC-SVC", name: "Professional Services", revenue: 1980000, cogs: 880000, grossProfit: 1100000, opex: 340000, ebit: 760000, margin: 38.4 },
    { id: "PC-MAINT", name: "Maintenance Contracts", revenue: 807500, cogs: 282000, grossProfit: 525500, opex: 180000, ebit: 345500, margin: 42.8 },
  ],
  internalOrders: [
    { id: "IO-2024-001", description: "Office renovation – Level 12", type: "Investment", costCenter: "CC-ADM-01", budget: 180000, actual: 142000, status: "Active", settled: false },
    { id: "IO-2024-002", description: "ERP implementation project", type: "Overhead", costCenter: "CC-IT-01", budget: 350000, actual: 298000, status: "Active", settled: false },
    { id: "IO-2024-003", description: "Q3 trade exhibition – Singapore", type: "Marketing", costCenter: "CC-SAL-01", budget: 45000, actual: 45000, status: "Completed", settled: true },
    { id: "IO-2024-004", description: "Factory expansion – Phase 1", type: "Investment", costCenter: "CC-OPS-02", budget: 1200000, actual: 820000, status: "Active", settled: false },
    { id: "IO-2024-005", description: "Staff training – Q2 2024", type: "Overhead", costCenter: "CC-HR-01", budget: 60000, actual: 58400, status: "Completed", settled: true },
  ],
  inventory: [
    { id: "MAT-1001", description: "Steel Sheet Grade A (per kg)", warehouse: "WH-01", uom: "KG", stock: 24800, reserved: 8400, available: 16400, unitCost: 3.85, totalValue: 95480, reorderPt: 10000, leadTime: 14 },
    { id: "MAT-1002", description: "Aluminium Profile 40x40", warehouse: "WH-01", uom: "PCS", stock: 1240, reserved: 320, available: 920, unitCost: 28.50, totalValue: 35340, reorderPt: 500, leadTime: 7 },
    { id: "MAT-2001", description: "Circuit Board Assembly Rev3", warehouse: "WH-02", uom: "PCS", stock: 380, reserved: 200, available: 180, unitCost: 148.00, totalValue: 56240, reorderPt: 200, leadTime: 21 },
    { id: "MAT-2002", description: "Servo Motor 200W", warehouse: "WH-02", uom: "PCS", stock: 92, reserved: 60, available: 32, unitCost: 485.00, totalValue: 44620, reorderPt: 80, leadTime: 30 },
    { id: "MAT-3001", description: "Packaging Carton – Large", warehouse: "WH-03", uom: "PCS", stock: 8400, reserved: 2100, available: 6300, unitCost: 1.20, totalValue: 10080, reorderPt: 3000, leadTime: 5 },
    { id: "FG-0010", description: "Industrial Controller Unit X200", warehouse: "WH-FG", uom: "PCS", stock: 48, reserved: 32, available: 16, unitCost: 2850.00, totalValue: 136800, reorderPt: 20, leadTime: 3 },
  ],
  goodsReceipt: [
    { id: "5000185", po: "PO-2024-089", vendor: "Acme Supplies Pte Ltd", material: "MAT-1001", postingDate: "2024-07-08", qty: 5000, uom: "KG", unitCost: 3.85, totalCost: 19250, threeWay: "Matched", status: "Posted" },
    { id: "5000186", po: "PO-2024-092", vendor: "Industrial Parts Ltd", material: "MAT-2002", postingDate: "2024-07-09", qty: 30, uom: "PCS", unitCost: 485, totalCost: 14550, threeWay: "Matched", status: "Posted" },
    { id: "5000187", po: "PO-2024-095", vendor: "TechCore Systems", material: "MAT-2001", postingDate: "2024-07-10", qty: 120, uom: "PCS", unitCost: 148, totalCost: 17760, threeWay: "Price variance", status: "Posted" },
    { id: "5000188", po: "PO-2024-098", vendor: "Office Essentials Sdn Bhd", material: "MAT-3001", postingDate: "2024-07-11", qty: 2000, uom: "PCS", unitCost: 1.20, totalCost: 2400, threeWay: "Pending invoice", status: "Posted" },
  ],
  threeWay: [
    { id: "3W-001", po: "PO-2024-089", gr: "5000185", invoice: "ACM-2024-889", vendor: "Acme Supplies Pte Ltd", poAmt: 19250, grAmt: 19250, invAmt: 19250, variance: 0, status: "Matched" },
    { id: "3W-002", po: "PO-2024-092", gr: "5000186", invoice: "IPL-4421", vendor: "Industrial Parts Ltd", poAmt: 14550, grAmt: 14550, invAmt: 14550, variance: 0, status: "Matched" },
    { id: "3W-003", po: "PO-2024-095", gr: "5000187", invoice: "TC-88234", vendor: "TechCore Systems", poAmt: 17760, grAmt: 17760, invAmt: 18480, variance: 720, status: "Price variance" },
    { id: "3W-004", po: "PO-2024-098", gr: "5000188", invoice: null, vendor: "Office Essentials Sdn Bhd", poAmt: 2400, grAmt: 2400, invAmt: null, variance: null, status: "Pending invoice" },
    { id: "3W-005", po: "PO-2024-101", gr: null, invoice: null, vendor: "Global Logistics Co", poAmt: 31200, grAmt: null, invAmt: null, variance: null, status: "GR pending" },
  ],
  mrp: [
    { id: "MAT-2002", description: "Servo Motor 200W", demand: 80, supply: 32, net: -48, reorderPt: 80, leadTime: 30, proposedPO: "Create PO: 80 pcs", status: "Shortage", priority: "Critical" },
    { id: "MAT-2001", description: "Circuit Board Assembly Rev3", demand: 200, supply: 180, net: -20, reorderPt: 200, leadTime: 21, proposedPO: "Create PO: 80 pcs", status: "Shortage", priority: "Critical" },
    { id: "FG-0010", description: "Industrial Controller X200", demand: 40, supply: 16, net: -24, reorderPt: 20, leadTime: 3, proposedPO: "Production order: 24 pcs", status: "Shortage", priority: "Critical" },
    { id: "MAT-1001", description: "Steel Sheet Grade A", demand: 20000, supply: 16400, net: -3600, reorderPt: 10000, leadTime: 14, proposedPO: "Create PO: 15000 KG", status: "Shortage", priority: "High" },
    { id: "MAT-1002", description: "Aluminium Profile 40x40", demand: 800, supply: 920, net: 120, reorderPt: 500, leadTime: 7, proposedPO: "", status: "OK", priority: "Normal" },
    { id: "MAT-3001", description: "Packaging Carton – Large", demand: 5000, supply: 6300, net: 1300, reorderPt: 3000, leadTime: 5, proposedPO: "", status: "OK", priority: "Normal" },
  ],
  pos: [
    { id: "PO-2024-089", vendor: "Acme Supplies Pte Ltd", vendorId: "V-001", date: "2024-07-01", deliveryDate: "2024-07-15", currency: "SGD", paymentTerm: "Net 30", total: 19250, status: "Received", approvalStatus: "Approved",
      lines: [
        { pos: 10, material: "MAT-1001", description: "Steel Sheet Grade A (per kg)", qty: 5000, uom: "KG", unitPrice: 3.85, netAmt: 19250, deliveryDate: "2024-07-15", grQty: 5000, openQty: 0, status: "Fully received" },
      ],
      grHistory: [{ grNo: "5000185", postingDate: "2024-07-08", qty: 5000, uom: "KG", amount: 19250, postedBy: "Ahmad Razak" }],
      approvals: [
        { level: "L1", approver: "Ahmad Razak", role: "Dept Manager – Operations", date: "2024-07-01 09:15", status: "Approved", comments: "Approved as per quarterly forecast" },
        { level: "L2", approver: "Chen Mei", role: "Finance Controller", date: "2024-07-01 14:32", status: "Approved", comments: "Within budget" },
      ]
    },
    { id: "PO-2024-095", vendor: "TechCore Systems", vendorId: "V-002", date: "2024-07-05", deliveryDate: "2024-07-20", currency: "SGD", paymentTerm: "Net 45", total: 17760, status: "Partial", approvalStatus: "Approved",
      lines: [
        { pos: 10, material: "MAT-2001", description: "Circuit Board Assembly Rev3", qty: 150, uom: "PCS", unitPrice: 148.00, netAmt: 22200, deliveryDate: "2024-07-20", grQty: 120, openQty: 30, status: "Partially received" },
      ],
      grHistory: [{ grNo: "5000187", postingDate: "2024-07-10", qty: 120, uom: "PCS", amount: 17760, postedBy: "Ahmad Razak" }],
      approvals: [
        { level: "L1", approver: "Ahmad Razak", role: "Dept Manager – Operations", date: "2024-07-05 10:00", status: "Approved", comments: "" },
        { level: "L2", approver: "Chen Mei", role: "Finance Controller", date: "2024-07-05 16:45", status: "Approved", comments: "Price approved per contract TC-2024" },
      ]
    },
    { id: "PO-2024-101", vendor: "Global Logistics Co", vendorId: "V-003", date: "2024-07-10", deliveryDate: "2024-08-10", currency: "USD", paymentTerm: "Net 60", total: 31200, status: "Open", approvalStatus: "Pending L2",
      lines: [
        { pos: 10, material: "SVC-LOG-01", description: "Freight forwarding – SEA route Q3", qty: 12, uom: "CBM", unitPrice: 1800, netAmt: 21600, deliveryDate: "2024-08-10", grQty: 0, openQty: 12, status: "Open" },
        { pos: 20, material: "SVC-CUS-01", description: "Customs clearance service", qty: 1, uom: "LOT", unitPrice: 9600, netAmt: 9600, deliveryDate: "2024-08-10", grQty: 0, openQty: 1, status: "Open" },
      ],
      grHistory: [],
      approvals: [
        { level: "L1", approver: "Ahmad Razak", role: "Dept Manager – Operations", date: "2024-07-10 11:20", status: "Approved", comments: "Required for Q3 shipments" },
        { level: "L2", approver: "Chen Mei", role: "Finance Controller", date: "", status: "Pending", comments: "" },
        { level: "L3", approver: "Robert Ng", role: "CEO", date: "", status: "Pending", comments: "" },
      ]
    },
  ],
  salesOrders: [
    { id: "SO-2024-218", customer: "PT Maju Jaya", customerId: "C-001", date: "2024-07-05", deliveryDate: "2024-07-20", currency: "SGD", paymentTerm: "Net 30", subtotal: 78000, tax: 0, total: 78000, status: "Delivered", billingStatus: "Invoiced",
      lines: [
        { pos: 10, material: "FG-0010", description: "Industrial Controller Unit X200", qty: 20, uom: "PCS", listPrice: 3500, discount: 5, unitPrice: 3325, netAmt: 66500, deliveredQty: 20, openQty: 0, status: "Delivered" },
        { pos: 20, material: "FG-0011", description: "Cable Assembly Set", qty: 20, uom: "PCS", listPrice: 580, discount: 0, unitPrice: 580, netAmt: 11500, deliveredQty: 20, openQty: 0, status: "Delivered" },
      ],
      deliveries: [{ id: "DEL-2024-128", date: "2024-07-18", carrier: "SingPost Logistics", tracking: "SP12345678SG", items: "20× Controller X200, 20× Cable Set", status: "Delivered", deliveredDate: "2024-07-20" }],
      invoices: [{ id: "8000068", amount: 78000, date: "2024-07-18", dueDate: "2024-08-17", paidDate: "", status: "Overdue" }],
    },
    { id: "SO-2024-221", customer: "Sunrise Trading Co", customerId: "C-002", date: "2024-07-08", deliveryDate: "2024-07-25", currency: "SGD", paymentTerm: "Net 45", subtotal: 145000, tax: 0, total: 145000, status: "Confirmed", billingStatus: "Invoiced",
      lines: [
        { pos: 10, material: "FG-0010", description: "Industrial Controller Unit X200", qty: 40, uom: "PCS", listPrice: 3500, discount: 8, unitPrice: 3220, netAmt: 128800, deliveredQty: 0, openQty: 40, status: "Pending delivery" },
        { pos: 20, material: "MAT-1002", description: "Aluminium Profile 40x40", qty: 200, uom: "PCS", listPrice: 32, discount: 0, unitPrice: 32, netAmt: 6400, deliveredQty: 0, openQty: 200, status: "Pending delivery" },
        { pos: 30, material: "SVC-INST-01", description: "Installation & commissioning", qty: 1, uom: "LOT", listPrice: 9800, discount: 0, unitPrice: 9800, netAmt: 9800, deliveredQty: 0, openQty: 1, status: "Pending delivery" },
      ],
      deliveries: [],
      invoices: [{ id: "8000069", amount: 145000, date: "2024-07-20", dueDate: "2024-09-03", paidDate: "", status: "Due soon" }],
    },
    { id: "SO-2024-225", customer: "Metro Construction Grp", customerId: "C-003", date: "2024-07-12", deliveryDate: "2024-08-10", currency: "SGD", paymentTerm: "Net 60", subtotal: 220000, tax: 0, total: 220000, status: "Open", billingStatus: "Not invoiced",
      lines: [
        { pos: 10, material: "FG-0010", description: "Industrial Controller Unit X200", qty: 60, uom: "PCS", listPrice: 3500, discount: 10, unitPrice: 3150, netAmt: 189000, deliveredQty: 0, openQty: 60, status: "Open" },
        { pos: 20, material: "SVC-MAINT-01", description: "Annual maintenance contract (3 yr)", qty: 1, uom: "LOT", listPrice: 31000, discount: 0, unitPrice: 31000, netAmt: 31000, deliveredQty: 0, openQty: 1, status: "Open" },
      ],
      deliveries: [],
      invoices: [],
    },
  ],
  sdInvoices: [
    { id: "8000068", soRef: "SO-2024-218", customer: "PT Maju Jaya", address: "Jl. Industri No. 45, Bekasi 17520, Indonesia", date: "2024-07-18", dueDate: "2024-08-17", currency: "SGD", subtotal: 78000, gst: 0, total: 78000, status: "Overdue", paidDate: "",
      lines: [
        { pos: 10, description: "Industrial Controller Unit X200", qty: 20, uom: "PCS", unitPrice: 3325, amount: 66500 },
        { pos: 20, description: "Cable Assembly Set", qty: 20, uom: "PCS", unitPrice: 580, amount: 11500 },
      ]
    },
    { id: "8000069", soRef: "SO-2024-221", customer: "Sunrise Trading Co", address: "88 International Road, #04-12, Singapore 629176", date: "2024-07-20", dueDate: "2024-09-03", currency: "SGD", subtotal: 145000, gst: 0, total: 145000, status: "Due soon", paidDate: "",
      lines: [
        { pos: 10, description: "Industrial Controller Unit X200", qty: 40, uom: "PCS", unitPrice: 3220, amount: 128800 },
        { pos: 20, description: "Aluminium Profile 40x40", qty: 200, uom: "PCS", unitPrice: 32, amount: 6400 },
        { pos: 30, description: "Installation & commissioning", qty: 1, uom: "LOT", unitPrice: 9800, amount: 9800 },
      ]
    },
    { id: "8000070", soRef: "", customer: "Metro Construction Grp", address: "30 Pioneer Crescent, Singapore 628494", date: "2024-07-22", dueDate: "2024-09-20", currency: "SGD", subtotal: 220000, gst: 0, total: 220000, status: "Current", paidDate: "",
      lines: [
        { pos: 10, description: "Industrial Controller Unit X200", qty: 60, uom: "PCS", unitPrice: 3150, amount: 189000 },
        { pos: 20, description: "Annual maintenance contract (3 yr)", qty: 1, uom: "LOT", unitPrice: 31000, amount: 31000 },
      ]
    },
  ],
  vendors: [
    { id: "V-001", name: "Acme Supplies Pte Ltd", type: "Supplier", country: "Singapore", currency: "SGD", paymentTerm: "Net 30", creditLimit: 500000, contact: "John Lim", email: "john@acmesupplies.sg", phone: "+65 6123 4567", address: "12 Tuas Ave 3, Singapore 638880", taxReg: "200912345K", status: "Active", rating: 4 },
    { id: "V-002", name: "TechCore Systems", type: "Supplier", country: "Singapore", currency: "SGD", paymentTerm: "Net 45", creditLimit: 300000, contact: "Alice Wong", email: "alice@techcore.sg", phone: "+65 6234 5678", address: "3 Science Park Dr, Singapore 118223", taxReg: "201512345M", status: "Active", rating: 3 },
    { id: "V-003", name: "Global Logistics Co", type: "Service Provider", country: "Malaysia", currency: "USD", paymentTerm: "Net 60", creditLimit: 200000, contact: "Rahman Ali", email: "rahman@globallogistics.my", phone: "+60 3 1234 5678", address: "Lot 5, Jalan Bukit Rimau, Shah Alam, Selangor", taxReg: "MY12345678", status: "Active", rating: 4 },
    { id: "V-004", name: "Industrial Parts Ltd", type: "Supplier", country: "Singapore", currency: "SGD", paymentTerm: "Net 30", creditLimit: 150000, contact: "David Koh", email: "david@indparts.sg", phone: "+65 6345 6789", address: "25 Benoi Sector, Singapore 629855", taxReg: "199912345C", status: "Active", rating: 5 },
  ],
};

// ─── SHARED UI ────────────────────────────────────────────────────────────────
const S = {
  card: { background: "#fff", borderRadius: 10, border: "1px solid #e8ecf0", padding: 20, marginBottom: 16 },
  btn: { cursor: "pointer", borderRadius: 6, border: "none", fontWeight: 600, fontSize: 13, display: "inline-flex", alignItems: "center", gap: 6, padding: "8px 14px" },
  input: { border: "1px solid #d1d5db", borderRadius: 6, padding: "8px 12px", fontSize: 13, width: "100%", outline: "none", background: "#fff", color: "#111827" },
  label: { fontSize: 12, fontWeight: 600, color: "#6b7280", display: "block", marginBottom: 4 },
};

const Badge = ({ status, children }) => {
  const map = {
    "Posted": ["#dcfce7","#166534"], "Draft": ["#fef9c3","#854d0e"], "Overdue": ["#fee2e2","#991b1b"],
    "Due soon": ["#fef3c7","#92400e"], "Pending": ["#e0f2fe","#075985"], "Current": ["#dcfce7","#166534"],
    "Active": ["#dcfce7","#166534"], "Approved": ["#dcfce7","#166534"], "Matched": ["#dcfce7","#166534"],
    "Unmatched": ["#fee2e2","#991b1b"], "Received": ["#dcfce7","#166534"], "Partial": ["#fef3c7","#92400e"],
    "Open": ["#e0f2fe","#075985"], "Shortage": ["#fee2e2","#991b1b"], "OK": ["#dcfce7","#166534"],
    "Critical": ["#fee2e2","#991b1b"], "High": ["#fef3c7","#92400e"], "Normal": ["#f3f4f6","#374151"],
    "Confirmed": ["#dcfce7","#166534"], "Delivered": ["#dcfce7","#166534"], "Invoiced": ["#dcfce7","#166534"],
    "Not invoiced": ["#f3f4f6","#374151"], "Fully depreciated": ["#f3f4f6","#374151"],
    "On track": ["#dcfce7","#166534"], "Warning": ["#fef3c7","#92400e"], "Overspent": ["#fee2e2","#991b1b"],
    "Price variance": ["#fef3c7","#92400e"], "Pending invoice": ["#e0f2fe","#075985"], "GR pending": ["#e0f2fe","#075985"],
    "Fully received": ["#dcfce7","#166534"], "Partially received": ["#fef3c7","#92400e"],
    "Pending delivery": ["#e0f2fe","#075985"],
    "Pending L2": ["#fef3c7","#92400e"],
  };
  const [bg, color] = map[status] ?? ["#f3f4f6","#374151"];
  return <span style={{ background: bg, color, fontSize: 11, fontWeight: 700, padding: "3px 8px", borderRadius: 20, whiteSpace: "nowrap" }}>{children ?? status}</span>;
};

const Stat = ({ label, value, sub, color = "#0f172a" }) => (
  <div style={{ ...S.card, padding: "16px 20px", flex: 1 }}>
    <div style={{ fontSize: 12, color: "#6b7280", fontWeight: 600, marginBottom: 4 }}>{label}</div>
    <div style={{ fontSize: 22, fontWeight: 700, color }}>{value}</div>
    {sub && <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 2 }}>{sub}</div>}
  </div>
);

const Tabs = ({ tabs, active, onChange }) => (
  <div style={{ display: "flex", borderBottom: "2px solid #e8ecf0", marginBottom: 20, gap: 4 }}>
    {tabs.map(t => (
      <button key={t} onClick={() => onChange(t)} style={{ ...S.btn, background: "none", color: active === t ? "#0ea5e9" : "#6b7280", borderBottom: active === t ? "2px solid #0ea5e9" : "2px solid transparent", borderRadius: "6px 6px 0 0", paddingBottom: 10, fontWeight: active === t ? 700 : 500, marginBottom: -2 }}>
        {t}
      </button>
    ))}
  </div>
);

const THead = ({ cols }) => (
  <thead><tr style={{ borderBottom: "2px solid #e8ecf0" }}>
    {cols.map((c, i) => <th key={i} style={{ textAlign: "left", padding: "8px 12px", fontSize: 11, fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.05em", whiteSpace: "nowrap" }}>{c}</th>)}
  </tr></thead>
);

const Tbl = ({ children, style }) => (
  <div style={{ overflowX: "auto", ...style }}>
    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>{children}</table>
  </div>
);

const TD = ({ children, style, align = "left" }) => (
  <td style={{ padding: "10px 12px", borderBottom: "1px solid #f1f5f9", color: "#374151", textAlign: align, ...style }}>{children}</td>
);

const BackBtn = ({ onBack, label = "Back to List" }) => (
  <button onClick={onBack} style={{ ...S.btn, background: "#f1f5f9", color: "#374151", marginBottom: 20 }}>
    <ArrowLeft size={14} /> {label}
  </button>
);

const SectionCard = ({ title, children, actions }) => (
  <div style={S.card}>
    {(title || actions) && (
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        {title && <div style={{ fontSize: 14, fontWeight: 700, color: "#0f172a" }}>{title}</div>}
        {actions && <div style={{ display: "flex", gap: 8 }}>{actions}</div>}
      </div>
    )}
    {children}
  </div>
);

const Field = ({ label, value, mono }) => (
  <div style={{ marginBottom: 12 }}>
    <div style={S.label}>{label}</div>
    <div style={{ fontSize: 13, color: "#111827", fontFamily: mono ? "monospace" : "inherit", fontWeight: 500 }}>{value || "–"}</div>
  </div>
);

const FormRow = ({ children, cols = 2 }) => (
  <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: "12px 20px", marginBottom: 12 }}>{children}</div>
);

const FormField = ({ label, children }) => (
  <div><label style={S.label}>{label}</label>{children}</div>
);

const ApprovalBadge = ({ status }) => {
  const map = { Approved: ["#dcfce7","#166534",CheckCircle], Pending: ["#fef9c3","#854d0e",Clock], Rejected: ["#fee2e2","#991b1b",XCircle] };
  const [bg, color, Icon] = map[status] ?? ["#f3f4f6","#374151",Clock];
  return <span style={{ background: bg, color, fontSize: 11, fontWeight: 700, padding: "3px 8px", borderRadius: 20, display: "inline-flex", alignItems: "center", gap: 4 }}><Icon size={10} />{status}</span>;
};

const PageHeader = ({ title, subtitle, actions, onBack }) => (
  <div style={{ padding: "20px 24px 0", display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 4 }}>
    <div>
      {onBack && <button onClick={onBack} style={{ ...S.btn, background: "none", color: "#6b7280", padding: "4px 0", marginBottom: 6, fontWeight: 500 }}><ArrowLeft size={14} /> Back</button>}
      <h1 style={{ fontSize: 20, fontWeight: 700, color: "#0f172a", margin: 0 }}>{title}</h1>
      {subtitle && <p style={{ fontSize: 13, color: "#6b7280", margin: "2px 0 0" }}>{subtitle}</p>}
    </div>
    {actions && <div style={{ display: "flex", gap: 8 }}>{actions}</div>}
  </div>
);

const ActionBar = ({ children }) => (
  <div style={{ display: "flex", gap: 8, padding: "12px 24px", background: "#f8fafc", borderBottom: "1px solid #e8ecf0", alignItems: "center" }}>
    {children}
  </div>
);

const Btn = ({ onClick, variant = "secondary", icon: Icon, children, disabled }) => {
  const variants = {
    primary: { background: "#0ea5e9", color: "#fff" },
    secondary: { background: "#f1f5f9", color: "#374151" },
    danger: { background: "#fee2e2", color: "#991b1b" },
    success: { background: "#dcfce7", color: "#166534" },
    ghost: { background: "none", color: "#374151", border: "1px solid #e2e8f0" },
  };
  return (
    <button onClick={onClick} disabled={disabled} style={{ ...S.btn, ...variants[variant], opacity: disabled ? 0.5 : 1, cursor: disabled ? "not-allowed" : "pointer" }}>
      {Icon && <Icon size={14} />}{children}
    </button>
  );
};

const Input = ({ value, onChange, placeholder, type = "text", style }) => (
  <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} type={type}
    style={{ ...S.input, ...style }} />
);

const Select = ({ value, onChange, options }) => (
  <select value={value} onChange={e => onChange(e.target.value)} style={{ ...S.input, appearance: "auto" }}>
    {options.map(o => <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>)}
  </select>
);

const InfoGrid = ({ items, cols = 3 }) => (
  <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: "0 24px" }}>
    {items.map(([label, value, mono]) => <Field key={label} label={label} value={value} mono={mono} />)}
  </div>
);

// ─── SIDEBAR ──────────────────────────────────────────────────────────────────
const NAV = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  {
    key: "fi", label: "FI – Financial Acc.", icon: BookOpen, children: [
      { key: "fi/gl", label: "General Ledger" }, { key: "fi/ap", label: "Accounts Payable" },
      { key: "fi/ar", label: "Accounts Receivable" }, { key: "fi/assets", label: "Asset Accounting" },
      { key: "fi/bank", label: "Bank Reconciliation" },
    ]
  },
  {
    key: "co", label: "CO – Controlling", icon: BarChart2, children: [
      { key: "co/cc", label: "Cost Centers" }, { key: "co/pc", label: "Profit Centers" },
      { key: "co/io", label: "Internal Orders" },
    ]
  },
  {
    key: "mm", label: "MM – Materials Mgmt", icon: Package, children: [
      { key: "mm/po", label: "Purchase Orders" }, { key: "mm/vendors", label: "Vendors" },
      { key: "mm/inv", label: "Inventory" }, { key: "mm/gr", label: "Goods Receipt" },
      { key: "mm/tw", label: "3-Way Matching" }, { key: "mm/mrp", label: "MRP / Planning" },
    ]
  },
  {
    key: "sd", label: "SD – Sales & Dist.", icon: TrendingUp, children: [
      { key: "sd/so", label: "Sales Orders" }, { key: "sd/inv", label: "Invoices" },
      { key: "sd/del", label: "Deliveries" }, { key: "sd/pr", label: "Pricing" }, { key: "sd/cr", label: "Credit Mgmt" },
    ]
  },
  {
    key: "x", label: "Cross-Module", icon: Settings, children: [
      { key: "x/wf", label: "Approval Workflows" }, { key: "x/fx", label: "Exchange Rates" },
      { key: "x/fiscal", label: "Fiscal Periods" }, { key: "x/docnum", label: "Document Numbering" },
    ]
  },
];

const Sidebar = ({ page, setPage, col, setCol }) => {
  const [open, setOpen] = useState({ fi: true, mm: true, sd: true, co: false, x: false });
  const dark = "#0f172a";
  return (
    <div style={{ width: col ? 52 : 220, background: dark, display: "flex", flexDirection: "column", flexShrink: 0, transition: "width .2s", overflowY: "auto", overflowX: "hidden" }}>
      <div style={{ padding: "16px 12px", display: "flex", alignItems: "center", gap: 10, borderBottom: "1px solid #1e293b" }}>
        {!col && <span style={{ color: "#38bdf8", fontWeight: 800, fontSize: 16, letterSpacing: -0.5 }}>ERP Suite</span>}
        <button onClick={() => setCol(!col)} style={{ marginLeft: "auto", background: "none", border: "none", color: "#94a3b8", cursor: "pointer" }}><Menu size={18} /></button>
      </div>
      <nav style={{ flex: 1, padding: "8px 0" }}>
        {NAV.map(item => {
          const Icon = item.icon;
          const active = page === item.key || page.startsWith(item.key + "/");
          if (!item.children) return (
            <button key={item.key} onClick={() => setPage(item.key)} style={{ width: "100%", background: active ? "#1e3a5f" : "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 10, padding: "9px 14px", color: active ? "#38bdf8" : "#94a3b8", textAlign: "left" }}>
              <Icon size={16} />{!col && <span style={{ fontSize: 13, fontWeight: active ? 700 : 400 }}>{item.label}</span>}
            </button>
          );
          const isOpen = open[item.key];
          return (
            <div key={item.key}>
              <button onClick={() => setOpen(o => ({ ...o, [item.key]: !o[item.key] }))} style={{ width: "100%", background: active && !isOpen ? "#1e293b" : "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 10, padding: "9px 14px", color: active ? "#38bdf8" : "#94a3b8", textAlign: "left" }}>
                <Icon size={16} />{!col && <><span style={{ fontSize: 13, flex: 1, fontWeight: active ? 700 : 400 }}>{item.label}</span>{isOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}</>}
              </button>
              {isOpen && !col && item.children.map(c => (
                <button key={c.key} onClick={() => setPage(c.key)} style={{ width: "100%", background: page === c.key ? "#1e3a5f" : "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", padding: "7px 14px 7px 38px", color: page === c.key ? "#38bdf8" : "#64748b", textAlign: "left" }}>
                  <span style={{ fontSize: 12, fontWeight: page === c.key ? 700 : 400 }}>{c.label}</span>
                </button>
              ))}
            </div>
          );
        })}
      </nav>
      {!col && <div style={{ padding: 14, borderTop: "1px solid #1e293b" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 28, height: 28, borderRadius: "50%", background: "#0ea5e9", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 12, fontWeight: 700 }}>CM</div>
          <div><div style={{ fontSize: 12, fontWeight: 600, color: "#e2e8f0" }}>Chen Mei</div><div style={{ fontSize: 10, color: "#64748b" }}>Finance Controller</div></div>
        </div>
      </div>}
    </div>
  );
};

// ─── TOPBAR ───────────────────────────────────────────────────────────────────
const FiscalBar = ({ period, setPeriod }) => {
  const fp = FISCAL_PERIODS[period - 1];
  return (
    <div style={{ background: "#1e3a5f", padding: "6px 20px", display: "flex", alignItems: "center", gap: 12 }}>
      <span style={{ color: "#94a3b8", fontSize: 11, fontWeight: 600 }}>FISCAL PERIOD</span>
      <select value={period} onChange={e => setPeriod(+e.target.value)} style={{ background: "#0f172a", color: "#38bdf8", border: "none", fontSize: 12, fontWeight: 700, cursor: "pointer", padding: "2px 4px", borderRadius: 4 }}>
        {FISCAL_PERIODS.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
      </select>
      {fp.locked && <span style={{ color: "#f59e0b", fontSize: 11, display: "flex", alignItems: "center", gap: 4 }}><Lock size={11} />Period Locked</span>}
      {!fp.locked && <span style={{ color: "#34d399", fontSize: 11, display: "flex", alignItems: "center", gap: 4 }}><Unlock size={11} />Period Open</span>}
    </div>
  );
};

const Topbar = ({ title, sub, bc }) => (
  <div style={{ background: "#fff", borderBottom: "1px solid #e8ecf0", padding: "0 24px", height: 56, display: "flex", alignItems: "center", gap: 12 }}>
    <div style={{ flex: 1 }}>
      <div style={{ fontSize: 16, fontWeight: 700, color: "#0f172a" }}>{title}</div>
      {bc && <div style={{ fontSize: 11, color: "#9ca3af" }}>{bc}</div>}
    </div>
    <div style={{ display: "flex", alignItems: "center", gap: 4, background: "#f8fafc", border: "1px solid #e8ecf0", borderRadius: 8, padding: "6px 12px", width: 220 }}>
      <Search size={13} color="#9ca3af" /><input placeholder="Search..." style={{ border: "none", background: "none", outline: "none", fontSize: 13, color: "#374151", width: "100%" }} />
    </div>
    <button style={{ ...S.btn, background: "#f1f5f9", color: "#374151", position: "relative" }}><Bell size={15} /><span style={{ position: "absolute", top: 4, right: 4, width: 8, height: 8, background: "#ef4444", borderRadius: "50%" }} /></button>
    <button style={{ ...S.btn, background: "#f1f5f9", color: "#374151" }}><Settings size={15} /></button>
  </div>
);

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
const Dashboard = () => {
  const COLORS = ["#0ea5e9","#06b6d4","#38bdf8","#7dd3fc"];
  const pie = M.profitCenters.map(p => ({ name: p.name, value: p.revenue }));
  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", gap: 16, marginBottom: 16 }}>
        <Stat label="YTD Revenue" value={fmt(M.kpis.revenue)} sub="vs SGD 11.2M prior year" color="#0ea5e9" />
        <Stat label="YTD Expenses" value={fmt(M.kpis.expenses)} sub="72% of revenue" color="#0f172a" />
        <Stat label="AR Outstanding" value={fmt(M.kpis.outstanding)} sub="3 invoices overdue" color="#ef4444" />
        <Stat label="Open Orders" value={M.kpis.orders.toLocaleString()} sub="Sales + Purchase" color="#0f172a" />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 16 }}>
        <div style={S.card}>
          <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>Revenue vs Expenses vs Budget</div>
          <ResponsiveContainer width="100%" height={200}>
            <ComposedChart data={M.chart}><CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} /><YAxis tick={{ fontSize: 11 }} tickFormatter={v => `${(v/1000).toFixed(0)}K`} />
              <Tooltip formatter={v => fmt(v)} />
              <Area type="monotone" dataKey="revenue" fill="#e0f2fe" stroke="#0ea5e9" strokeWidth={2} />
              <Bar dataKey="expenses" fill="#f1f5f9" stroke="#94a3b8" radius={[3,3,0,0]} />
              <Line type="monotone" dataKey="budget" stroke="#f59e0b" strokeWidth={2} strokeDasharray="5 5" dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
        <div style={S.card}>
          <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>Revenue by Segment</div>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart><Pie data={pie} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" label={({ name, percent }) => `${(percent*100).toFixed(0)}%`} labelLine={false} fontSize={10}>
              {pie.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Pie><Tooltip formatter={v => fmt(v)} /></PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

// ─── FI PAGES ─────────────────────────────────────────────────────────────────
const GLPage = ({ period, onDrill }) => {
  const [q, setQ] = useState("");
  const rows = M.glEntries.filter(r => r.description.toLowerCase().includes(q.toLowerCase()) || r.id.includes(q));
  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>General Ledger – P{period}/2024</h2>
        <div style={{ display: "flex", gap: 8 }}>
          <Btn icon={Plus} variant="primary" onClick={() => onDrill("new-je", {})}>New Journal Entry</Btn>
          <Btn icon={Download} variant="ghost">Export</Btn>
        </div>
      </div>
      <div style={S.card}>
        <Input value={q} onChange={setQ} placeholder="Search entries…" style={{ width: 300, marginBottom: 16 }} />
        <Tbl>
          <THead cols={["Doc No","Type","Period","Date","Description","Cost Center","Currency","Debit","Credit","Status",""]} />
          <tbody>
            {rows.map(r => (
              <tr key={r.id} style={{ cursor: "pointer" }} onMouseEnter={e => e.currentTarget.style.background = "#f8fafc"} onMouseLeave={e => e.currentTarget.style.background = ""}>
                <TD><span style={{ color: "#0ea5e9", fontWeight: 600, fontFamily: "monospace" }}>{r.id}</span></TD>
                <TD><span style={{ fontFamily: "monospace", background: "#f1f5f9", padding: "2px 6px", borderRadius: 4, fontSize: 11 }}>{r.docType}</span></TD>
                <TD>{r.period}</TD><TD>{fmtDate(r.date)}</TD>
                <TD style={{ maxWidth: 220 }}>{r.description}</TD>
                <TD><span style={{ fontFamily: "monospace", fontSize: 11 }}>{r.costCenter}</span></TD>
                <TD>{r.currency}</TD>
                <TD align="right">{fmtN(r.debit)}</TD>
                <TD align="right">{fmtN(r.credit)}</TD>
                <TD><Badge status={r.status} /></TD>
                <TD><Btn icon={Eye} variant="ghost" onClick={() => onDrill("gl-detail", r)}>View</Btn></TD>
              </tr>
            ))}
          </tbody>
        </Tbl>
      </div>
    </div>
  );
};

const APPage = ({ onDrill }) => {
  const totals = { total: M.ap.reduce((a, r) => a + r.amount, 0), overdue: M.ap.filter(r => r.status === "Overdue").reduce((a, r) => a + r.amount, 0) };
  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", gap: 16, marginBottom: 16 }}>
        <Stat label="Total Payable" value={fmt(totals.total)} /><Stat label="Overdue" value={fmt(totals.overdue)} color="#ef4444" /><Stat label="Due This Week" value={fmt(128000)} />
      </div>
      <div style={S.card}>
        <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 16 }}>Open Items</div>
        <Tbl>
          <THead cols={["Doc No","Vendor","Invoice","Amount","Currency","Due Date","Aging (days)","Terms","Approval","Status",""]} />
          <tbody>
            {M.ap.map(r => (
              <tr key={r.id}>
                <TD><span style={{ color: "#0ea5e9", fontWeight: 600, fontFamily: "monospace" }}>{r.id}</span></TD>
                <TD>{r.vendor}</TD><TD style={{ fontFamily: "monospace", fontSize: 11 }}>{r.invoice}</TD>
                <TD align="right" style={{ fontWeight: 600 }}>{fmt(r.amount)}</TD>
                <TD>{r.currency}</TD><TD>{fmtDate(r.due)}</TD>
                <TD align="right" style={{ color: r.aging > 0 ? "#ef4444" : "#374151" }}>{r.aging > 0 ? `+${r.aging}` : r.aging}</TD>
                <TD>{r.paymentTerm}</TD><TD><ApprovalBadge status={r.approvalStatus} /></TD>
                <TD><Badge status={r.status} /></TD>
                <TD><Btn icon={Eye} variant="ghost" onClick={() => onDrill("ap-detail", r)}>View</Btn></TD>
              </tr>
            ))}
          </tbody>
        </Tbl>
      </div>
    </div>
  );
};

const ARPage = ({ onDrill }) => (
  <div style={{ padding: 24 }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
      <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>Accounts Receivable</h2>
    </div>
    <div style={S.card}>
      <Tbl>
        <THead cols={["Doc No","Customer","Invoice","Amount","Currency","Due","Aging","Credit Limit","Credit Used","Status",""]} />
        <tbody>
          {M.ar.map(r => (
            <tr key={r.id}>
              <TD><span style={{ color: "#0ea5e9", fontWeight: 600, fontFamily: "monospace" }}>{r.id}</span></TD>
              <TD>{r.customer}</TD><TD style={{ fontFamily: "monospace", fontSize: 11 }}>{r.invoice}</TD>
              <TD align="right" style={{ fontWeight: 600 }}>{fmt(r.amount)}</TD><TD>{r.currency}</TD>
              <TD>{fmtDate(r.due)}</TD>
              <TD align="right" style={{ color: r.aging > 0 ? "#ef4444" : "#374151" }}>{r.aging > 0 ? `+${r.aging}` : r.aging}</TD>
              <TD align="right">{fmt(r.creditLimit)}</TD>
              <TD align="right">{fmt(r.creditUsed)}</TD>
              <TD><Badge status={r.status} /></TD>
              <TD><Btn icon={Eye} variant="ghost" onClick={() => onDrill("ar-detail", r)}>View</Btn></TD>
            </tr>
          ))}
        </tbody>
      </Tbl>
    </div>
  </div>
);

const AssetsPage = ({ onDrill }) => (
  <div style={{ padding: 24 }}>
    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
      <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>Asset Register</h2>
      <Btn icon={Plus} variant="primary">Add Asset</Btn>
    </div>
    <div style={S.card}>
      <Tbl>
        <THead cols={["Asset No","Description","Class","Acquisition","Cost","Accum. Depr","Net Book Value","Depr Rate","Status",""]} />
        <tbody>
          {M.assets.map(r => (
            <tr key={r.id}>
              <TD><span style={{ fontFamily: "monospace", fontWeight: 600, color: "#0ea5e9" }}>{r.id}</span></TD>
              <TD>{r.description}</TD><TD>{r.class}</TD><TD>{fmtDate(r.acquisitionDate)}</TD>
              <TD align="right">{fmt(r.cost)}</TD><TD align="right" style={{ color: "#ef4444" }}>{fmt(r.accumDepr)}</TD>
              <TD align="right" style={{ fontWeight: 700 }}>{fmt(r.netBook)}</TD>
              <TD align="right">{r.deprRate}%</TD>
              <TD><Badge status={r.status} /></TD>
              <TD><Btn icon={Eye} variant="ghost" onClick={() => onDrill("asset-detail", r)}>View</Btn></TD>
            </tr>
          ))}
        </tbody>
      </Tbl>
    </div>
  </div>
);

const BankPage = () => (
  <div style={{ padding: 24 }}>
    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
      <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>Bank Reconciliation</h2>
      <Btn icon={RefreshCw} variant="primary">Auto-Match</Btn>
    </div>
    <div style={S.card}>
      <Tbl>
        <THead cols={["ID","Bank Account","Date","Description","Bank Amount","GL Amount","Reference","Status"]} />
        <tbody>
          {M.bankRecon.map(r => (
            <tr key={r.id}>
              <TD style={{ fontFamily: "monospace", fontWeight: 600, color: "#0ea5e9" }}>{r.id}</TD>
              <TD>{r.bank}</TD><TD>{fmtDate(r.date)}</TD><TD>{r.description}</TD>
              <TD align="right">{fmt(r.bankAmt)}</TD>
              <TD align="right">{r.glAmt ? fmt(r.glAmt) : <span style={{ color: "#ef4444" }}>–</span>}</TD>
              <TD style={{ fontFamily: "monospace", fontSize: 11 }}>{r.ref}</TD>
              <TD><Badge status={r.status} /></TD>
            </tr>
          ))}
        </tbody>
      </Tbl>
    </div>
  </div>
);

// ─── CO PAGES ─────────────────────────────────────────────────────────────────
const CCPage = () => (
  <div style={{ padding: 24 }}>
    <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Cost Center Report</h2>
    <div style={S.card}>
      <Tbl>
        <THead cols={["Cost Center","Name","Dept","Manager","Budget","Actual","Committed","Remaining","Utilisation","Status"]} />
        <tbody>
          {M.costCenters.map(r => {
            const util = Math.round(((r.actual + r.committed) / r.budget) * 100);
            return (
              <tr key={r.id}>
                <TD style={{ fontFamily: "monospace", fontWeight: 600, color: "#0ea5e9" }}>{r.id}</TD>
                <TD>{r.name}</TD><TD>{r.dept}</TD><TD>{r.manager}</TD>
                <TD align="right">{fmt(r.budget)}</TD><TD align="right">{fmt(r.actual)}</TD>
                <TD align="right">{fmt(r.committed)}</TD>
                <TD align="right" style={{ color: r.remaining < 0 ? "#ef4444" : "#166534", fontWeight: 600 }}>{fmt(r.remaining)}</TD>
                <TD>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 80, height: 6, background: "#e8ecf0", borderRadius: 3 }}>
                      <div style={{ width: `${Math.min(util,100)}%`, height: "100%", background: util > 100 ? "#ef4444" : util > 85 ? "#f59e0b" : "#10b981", borderRadius: 3 }} />
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 600 }}>{util}%</span>
                  </div>
                </TD>
                <TD><Badge status={r.status} /></TD>
              </tr>
            );
          })}
        </tbody>
      </Tbl>
    </div>
  </div>
);

const PCPage = () => (
  <div style={{ padding: 24 }}>
    <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Profit Center Report</h2>
    <div style={S.card}>
      <Tbl>
        <THead cols={["Profit Center","Name","Revenue","COGS","Gross Profit","OpEx","EBIT","Margin"]} />
        <tbody>
          {M.profitCenters.map(r => (
            <tr key={r.id}>
              <TD style={{ fontFamily: "monospace", fontWeight: 600, color: "#0ea5e9" }}>{r.id}</TD>
              <TD>{r.name}</TD>
              <TD align="right">{fmt(r.revenue)}</TD>
              <TD align="right" style={{ color: "#ef4444" }}>{fmt(r.cogs)}</TD>
              <TD align="right" style={{ fontWeight: 600 }}>{fmt(r.grossProfit)}</TD>
              <TD align="right">{fmt(r.opex)}</TD>
              <TD align="right" style={{ fontWeight: 700 }}>{fmt(r.ebit)}</TD>
              <TD align="right"><span style={{ fontWeight: 700, color: r.margin > 30 ? "#166534" : r.margin > 15 ? "#0f172a" : "#92400e" }}>{r.margin}%</span></TD>
            </tr>
          ))}
        </tbody>
      </Tbl>
    </div>
  </div>
);

const IOPage = () => (
  <div style={{ padding: 24 }}>
    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
      <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>Internal Orders</h2>
      <Btn icon={Plus} variant="primary">Create Order</Btn>
    </div>
    <div style={S.card}>
      <Tbl>
        <THead cols={["Order No","Description","Type","Cost Center","Budget","Actual","Variance","Status","Settled"]} />
        <tbody>
          {M.internalOrders.map(r => (
            <tr key={r.id}>
              <TD style={{ fontFamily: "monospace", fontWeight: 600, color: "#0ea5e9" }}>{r.id}</TD>
              <TD>{r.description}</TD><TD>{r.type}</TD><TD style={{ fontFamily: "monospace", fontSize: 11 }}>{r.costCenter}</TD>
              <TD align="right">{fmt(r.budget)}</TD><TD align="right">{fmt(r.actual)}</TD>
              <TD align="right" style={{ color: r.actual > r.budget ? "#ef4444" : "#166534", fontWeight: 600 }}>{fmt(r.budget - r.actual)}</TD>
              <TD><Badge status={r.status} /></TD>
              <TD>{r.settled ? <CheckCircle size={14} color="#10b981" /> : <Clock size={14} color="#94a3b8" />}</TD>
            </tr>
          ))}
        </tbody>
      </Tbl>
    </div>
  </div>
);

// ─── MM PAGES ─────────────────────────────────────────────────────────────────
const POPage = ({ onDrill }) => (
  <div style={{ padding: 24 }}>
    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
      <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>Purchase Orders</h2>
      <div style={{ display: "flex", gap: 8 }}>
        <Btn icon={Plus} variant="primary" onClick={() => onDrill("new-po", {})}>New PO</Btn>
        <Btn icon={Download} variant="ghost">Export</Btn>
      </div>
    </div>
    <div style={S.card}>
      <Tbl>
        <THead cols={["PO Number","Vendor","Date","Delivery Date","Currency","Total","Approval","Status",""]} />
        <tbody>
          {M.pos.map(r => (
            <tr key={r.id}>
              <TD><span style={{ color: "#0ea5e9", fontWeight: 700, fontFamily: "monospace" }}>{r.id}</span></TD>
              <TD>{r.vendor}</TD><TD>{fmtDate(r.date)}</TD><TD>{fmtDate(r.deliveryDate)}</TD>
              <TD>{r.currency}</TD>
              <TD align="right" style={{ fontWeight: 700 }}>{fmt(r.total, r.currency)}</TD>
              <TD><ApprovalBadge status={r.approvalStatus === "Approved" ? "Approved" : "Pending"} /></TD>
              <TD><Badge status={r.status} /></TD>
              <TD><Btn icon={Eye} variant="ghost" onClick={() => onDrill("po-detail", r)}>Open</Btn></TD>
            </tr>
          ))}
        </tbody>
      </Tbl>
    </div>
  </div>
);

const VendorsPage = ({ onDrill }) => (
  <div style={{ padding: 24 }}>
    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
      <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>Vendor Master</h2>
      <Btn icon={Plus} variant="primary">New Vendor</Btn>
    </div>
    <div style={S.card}>
      <Tbl>
        <THead cols={["Vendor ID","Name","Type","Country","Currency","Payment Terms","Contact","Rating","Status",""]} />
        <tbody>
          {M.vendors.map(r => (
            <tr key={r.id}>
              <TD style={{ fontFamily: "monospace", fontWeight: 600, color: "#0ea5e9" }}>{r.id}</TD>
              <TD style={{ fontWeight: 600 }}>{r.name}</TD><TD>{r.type}</TD><TD>{r.country}</TD>
              <TD>{r.currency}</TD><TD>{r.paymentTerm}</TD>
              <TD style={{ fontSize: 11 }}>{r.contact}</TD>
              <TD>{Array.from({ length: 5 }, (_, i) => <Star key={i} size={11} fill={i < r.rating ? "#f59e0b" : "none"} color={i < r.rating ? "#f59e0b" : "#d1d5db"} />)}</TD>
              <TD><Badge status={r.status} /></TD>
              <TD><Btn icon={Eye} variant="ghost" onClick={() => onDrill("vendor-detail", r)}>Open</Btn></TD>
            </tr>
          ))}
        </tbody>
      </Tbl>
    </div>
  </div>
);

const InvPage = () => (
  <div style={{ padding: 24 }}>
    <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Inventory</h2>
    <div style={S.card}>
      <Tbl>
        <THead cols={["Material","Description","WH","UOM","Stock","Reserved","Available","Unit Cost","Total Value","Reorder Pt","Lead Time"]} />
        <tbody>
          {M.inventory.map(r => (
            <tr key={r.id}>
              <TD style={{ fontFamily: "monospace", fontWeight: 600, color: "#0ea5e9" }}>{r.id}</TD>
              <TD>{r.description}</TD><TD>{r.warehouse}</TD><TD>{r.uom}</TD>
              <TD align="right">{fmtN(r.stock)}</TD>
              <TD align="right" style={{ color: "#f59e0b" }}>{fmtN(r.reserved)}</TD>
              <TD align="right" style={{ fontWeight: 700, color: r.available <= r.reorderPt ? "#ef4444" : "#166534" }}>{fmtN(r.available)}</TD>
              <TD align="right">{fmtN(r.unitCost)}</TD>
              <TD align="right">{fmt(r.totalValue)}</TD>
              <TD align="right">{fmtN(r.reorderPt)}</TD>
              <TD align="right">{r.leadTime}d</TD>
            </tr>
          ))}
        </tbody>
      </Tbl>
    </div>
  </div>
);

const GRPage = () => (
  <div style={{ padding: 24 }}>
    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
      <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>Goods Receipt</h2>
      <Btn icon={Plus} variant="primary">Post GR</Btn>
    </div>
    <div style={S.card}>
      <Tbl>
        <THead cols={["GR No","PO Reference","Vendor","Material","Posting Date","Qty","UOM","Unit Cost","Total Cost","3-Way Match","Status"]} />
        <tbody>
          {M.goodsReceipt.map(r => (
            <tr key={r.id}>
              <TD style={{ fontFamily: "monospace", fontWeight: 600, color: "#0ea5e9" }}>{r.id}</TD>
              <TD style={{ fontFamily: "monospace", fontSize: 11 }}>{r.po}</TD>
              <TD>{r.vendor}</TD><TD style={{ fontFamily: "monospace", fontSize: 11 }}>{r.material}</TD>
              <TD>{fmtDate(r.postingDate)}</TD>
              <TD align="right">{fmtN(r.qty)}</TD><TD>{r.uom}</TD>
              <TD align="right">{fmtN(r.unitCost)}</TD>
              <TD align="right" style={{ fontWeight: 700 }}>{fmt(r.totalCost)}</TD>
              <TD><Badge status={r.threeWay} /></TD>
              <TD><Badge status={r.status} /></TD>
            </tr>
          ))}
        </tbody>
      </Tbl>
    </div>
  </div>
);

const TWPage = () => (
  <div style={{ padding: 24 }}>
    <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>3-Way Matching</h2>
    <div style={S.card}>
      <Tbl>
        <THead cols={["Match ID","PO","GR","Invoice","Vendor","PO Amount","GR Amount","Inv Amount","Variance","Status"]} />
        <tbody>
          {M.threeWay.map(r => (
            <tr key={r.id}>
              <TD style={{ fontFamily: "monospace", fontWeight: 600, color: "#0ea5e9" }}>{r.id}</TD>
              <TD style={{ fontFamily: "monospace", fontSize: 11 }}>{r.po}</TD>
              <TD style={{ fontFamily: "monospace", fontSize: 11 }}>{r.gr ?? "–"}</TD>
              <TD style={{ fontFamily: "monospace", fontSize: 11 }}>{r.invoice ?? "–"}</TD>
              <TD>{r.vendor}</TD>
              <TD align="right">{fmt(r.poAmt)}</TD>
              <TD align="right">{r.grAmt != null ? fmt(r.grAmt) : "–"}</TD>
              <TD align="right">{r.invAmt != null ? fmt(r.invAmt) : "–"}</TD>
              <TD align="right" style={{ color: r.variance > 0 ? "#ef4444" : "#166534", fontWeight: r.variance > 0 ? 700 : 400 }}>
                {r.variance != null ? (r.variance === 0 ? "–" : fmt(r.variance)) : "–"}
              </TD>
              <TD><Badge status={r.status} /></TD>
            </tr>
          ))}
        </tbody>
      </Tbl>
    </div>
  </div>
);

const MRPPage = () => (
  <div style={{ padding: 24 }}>
    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
      <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>MRP / Planning Run</h2>
      <Btn icon={Zap} variant="primary">Run MRP</Btn>
    </div>
    <div style={S.card}>
      <Tbl>
        <THead cols={["Material","Description","Demand","Supply","Net Req.","Reorder Pt","Lead Time","Proposed Action","Priority","Status"]} />
        <tbody>
          {M.mrp.map(r => (
            <tr key={r.id}>
              <TD style={{ fontFamily: "monospace", fontWeight: 600, color: "#0ea5e9" }}>{r.id}</TD>
              <TD>{r.description}</TD>
              <TD align="right">{fmtN(r.demand)}</TD>
              <TD align="right">{fmtN(r.supply)}</TD>
              <TD align="right" style={{ fontWeight: 700, color: r.net < 0 ? "#ef4444" : "#166534" }}>{fmtN(r.net)}</TD>
              <TD align="right">{fmtN(r.reorderPt)}</TD>
              <TD align="right">{r.leadTime}d</TD>
              <TD style={{ fontSize: 11 }}>{r.proposedPO || "–"}</TD>
              <TD><Badge status={r.priority} /></TD>
              <TD><Badge status={r.status} /></TD>
            </tr>
          ))}
        </tbody>
      </Tbl>
    </div>
  </div>
);

// ─── SD PAGES ─────────────────────────────────────────────────────────────────
const SOPage = ({ onDrill }) => (
  <div style={{ padding: 24 }}>
    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
      <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>Sales Orders</h2>
      <div style={{ display: "flex", gap: 8 }}>
        <Btn icon={Plus} variant="primary" onClick={() => onDrill("new-so", {})}>New Order</Btn>
        <Btn icon={Download} variant="ghost">Export</Btn>
      </div>
    </div>
    <div style={S.card}>
      <Tbl>
        <THead cols={["SO Number","Customer","Order Date","Delivery Date","Currency","Total","Billing","Status",""]} />
        <tbody>
          {M.salesOrders.map(r => (
            <tr key={r.id}>
              <TD><span style={{ color: "#0ea5e9", fontWeight: 700, fontFamily: "monospace" }}>{r.id}</span></TD>
              <TD>{r.customer}</TD><TD>{fmtDate(r.date)}</TD><TD>{fmtDate(r.deliveryDate)}</TD>
              <TD>{r.currency}</TD>
              <TD align="right" style={{ fontWeight: 700 }}>{fmt(r.total)}</TD>
              <TD><Badge status={r.billingStatus} /></TD>
              <TD><Badge status={r.status} /></TD>
              <TD><Btn icon={Eye} variant="ghost" onClick={() => onDrill("so-detail", r)}>Open</Btn></TD>
            </tr>
          ))}
        </tbody>
      </Tbl>
    </div>
  </div>
);

const SDInvoicePage = ({ onDrill }) => {
  const total = M.sdInvoices.reduce((a, r) => a + r.total, 0);
  const outstanding = M.sdInvoices.filter(r => r.status !== "Paid").reduce((a, r) => a + r.total, 0);
  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", gap: 16, marginBottom: 16 }}>
        <Stat label="Total Invoiced" value={fmt(total)} /><Stat label="Outstanding" value={fmt(outstanding)} color="#ef4444" /><Stat label="Collected" value={fmt(0)} color="#166534" />
      </div>
      <div style={S.card}>
        <Tbl>
          <THead cols={["Invoice No","SO Ref","Customer","Invoice Date","Due Date","Currency","Total","Status",""]} />
          <tbody>
            {M.sdInvoices.map(r => (
              <tr key={r.id}>
                <TD><span style={{ color: "#0ea5e9", fontWeight: 700, fontFamily: "monospace" }}>{r.id}</span></TD>
                <TD style={{ fontFamily: "monospace", fontSize: 11 }}>{r.soRef || "–"}</TD>
                <TD>{r.customer}</TD><TD>{fmtDate(r.date)}</TD><TD>{fmtDate(r.dueDate)}</TD>
                <TD>{r.currency}</TD>
                <TD align="right" style={{ fontWeight: 700 }}>{fmt(r.total)}</TD>
                <TD><Badge status={r.status} /></TD>
                <TD><Btn icon={Eye} variant="ghost" onClick={() => onDrill("invoice-detail", r)}>Open</Btn></TD>
              </tr>
            ))}
          </tbody>
        </Tbl>
      </div>
    </div>
  );
};

const DelivPage = () => (
  <div style={{ padding: 24 }}>
    <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Deliveries</h2>
    <div style={S.card}>
      {M.salesOrders.filter(s => s.deliveries.length).map(s => s.deliveries.map(d => (
        <div key={d.id} style={{ display: "flex", alignItems: "center", gap: 16, padding: "14px 0", borderBottom: "1px solid #f1f5f9" }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 13 }}>{d.id}</div>
            <div style={{ fontSize: 12, color: "#6b7280", marginTop: 2 }}>{d.items}</div>
          </div>
          <div style={{ fontSize: 12, color: "#374151" }}><span style={{ fontWeight: 600 }}>Carrier:</span> {d.carrier}</div>
          <div style={{ fontFamily: "monospace", fontSize: 11, color: "#0ea5e9" }}>{d.tracking}</div>
          <Badge status={d.status} />
        </div>
      )))}
    </div>
  </div>
);

const PricingPage = () => (
  <div style={{ padding: 24 }}>
    <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Pricing Conditions</h2>
    <div style={S.card}>
      <div style={{ color: "#6b7280", fontSize: 13 }}>Price lists, discounts, and surcharges configured per customer group and material.</div>
    </div>
  </div>
);

const CreditPage = () => (
  <div style={{ padding: 24 }}>
    <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Credit Management</h2>
    <div style={S.card}>
      <Tbl>
        <THead cols={["Customer","Credit Limit","Exposure","Utilisation","Status"]} />
        <tbody>
          {M.ar.map(r => {
            const util = Math.round((r.creditUsed / r.creditLimit) * 100);
            return (
              <tr key={r.id}>
                <TD>{r.customer}</TD>
                <TD align="right">{fmt(r.creditLimit)}</TD>
                <TD align="right">{fmt(r.creditUsed)}</TD>
                <TD>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 100, height: 6, background: "#e8ecf0", borderRadius: 3 }}>
                      <div style={{ width: `${Math.min(util,100)}%`, height: "100%", background: util > 90 ? "#ef4444" : util > 70 ? "#f59e0b" : "#10b981", borderRadius: 3 }} />
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 700 }}>{util}%</span>
                  </div>
                </TD>
                <TD><Badge status={util > 90 ? "Overdue" : util > 70 ? "Warning" : "Active"} /></TD>
              </tr>
            );
          })}
        </tbody>
      </Tbl>
    </div>
  </div>
);

const WFPage = () => (
  <div style={{ padding: 24 }}>
    <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Approval Workflows – Pending Queue</h2>
    <div style={S.card}>
      {M.pos.filter(p => p.approvalStatus !== "Approved").map(p => (
        <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 16, padding: "12px 0", borderBottom: "1px solid #f1f5f9" }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 13 }}>{p.id} – {p.vendor}</div>
            <div style={{ fontSize: 12, color: "#6b7280" }}>{fmt(p.total, p.currency)} | {p.approvalStatus}</div>
          </div>
          <Btn icon={CheckSquare} variant="success">Approve</Btn>
          <Btn icon={XCircle} variant="danger">Reject</Btn>
        </div>
      ))}
    </div>
  </div>
);

const FXPage = () => {
  const rates = [
    { from: "SGD", to: "USD", rate: 0.7412 }, { from: "SGD", to: "EUR", rate: 0.6893 },
    { from: "SGD", to: "MYR", rate: 3.4821 }, { from: "SGD", to: "IDR", rate: 11234 },
    { from: "SGD", to: "JPY", rate: 109.84 },
  ];
  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>Exchange Rates</h2>
        <Btn icon={RefreshCw} variant="primary">Update Rates</Btn>
      </div>
      <div style={S.card}>
        <Tbl>
          <THead cols={["From","To","Rate","Valid Date"]} />
          <tbody>
            {rates.map((r, i) => (
              <tr key={i}>
                <TD style={{ fontWeight: 700 }}>{r.from}</TD><TD style={{ fontWeight: 700 }}>{r.to}</TD>
                <TD style={{ fontFamily: "monospace", fontWeight: 700, fontSize: 15 }}>{r.rate}</TD>
                <TD>{fmtDate("2024-07-11")}</TD>
              </tr>
            ))}
          </tbody>
        </Tbl>
      </div>
    </div>
  );
};

const FiscalPage = () => {
  const [periods, setPeriods] = useState(FISCAL_PERIODS);
  const [confirm, setConfirm] = useState(null);
  return (
    <div style={{ padding: 24 }}>
      <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Fiscal Period Management</h2>
      <div style={S.card}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12 }}>
          {periods.map(p => (
            <div key={p.id} style={{ border: "1px solid #e8ecf0", borderRadius: 8, padding: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div><div style={{ fontWeight: 600, fontSize: 13 }}>{p.label}</div><div style={{ fontSize: 11, color: p.locked ? "#ef4444" : "#10b981" }}>{p.locked ? "🔒 Locked" : "🔓 Open"}</div></div>
              <button onClick={() => setConfirm(p.id)} style={{ ...S.btn, background: p.locked ? "#dcfce7" : "#fee2e2", color: p.locked ? "#166534" : "#991b1b", fontSize: 11, padding: "4px 10px" }}>
                {p.locked ? "Open" : "Close"}
              </button>
            </div>
          ))}
        </div>
        {confirm && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }}>
            <div style={{ background: "#fff", borderRadius: 12, padding: 28, width: 360 }}>
              <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 8 }}>Confirm Period Action</div>
              <div style={{ fontSize: 13, color: "#374151", marginBottom: 20 }}>Are you sure you want to {periods.find(p => p.id === confirm)?.locked ? "open" : "close"} {periods.find(p => p.id === confirm)?.label}? This action will be audit-logged.</div>
              <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                <Btn onClick={() => setConfirm(null)}>Cancel</Btn>
                <Btn variant="primary" onClick={() => { setPeriods(ps => ps.map(p => p.id === confirm ? { ...p, locked: !p.locked } : p)); setConfirm(null); }}>Confirm</Btn>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const DocNumPage = () => {
  const series = [
    { type: "Purchase Order", prefix: "PO-YYYY-", current: 101, next: "PO-2024-102", digits: 3 },
    { type: "Sales Order", prefix: "SO-YYYY-", current: 225, next: "SO-2024-226", digits: 3 },
    { type: "Goods Receipt", prefix: "", current: 5000188, next: "5000189", digits: 7 },
    { type: "Customer Invoice (SD)", prefix: "", current: 8000070, next: "8000071", digits: 7 },
    { type: "Accounting Document", prefix: "", current: 1000843, next: "1000844", digits: 7 },
    { type: "Delivery Note", prefix: "DEL-YYYY-", current: 128, next: "DEL-2024-129", digits: 3 },
    { type: "Asset Number", prefix: "A-", current: 5, next: "A-0006", digits: 4 },
    { type: "Vendor ID", prefix: "V-", current: 4, next: "V-005", digits: 3 },
  ];
  return (
    <div style={{ padding: 24 }}>
      <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Document Numbering</h2>
      <div style={S.card}>
        <Tbl>
          <THead cols={["Document Type","Prefix","Current Number","Next Number","Digits"]} />
          <tbody>
            {series.map((r, i) => (
              <tr key={i}>
                <TD style={{ fontWeight: 600 }}>{r.type}</TD>
                <TD style={{ fontFamily: "monospace", fontSize: 12 }}>{r.prefix || "–"}</TD>
                <TD align="right" style={{ fontFamily: "monospace" }}>{r.current}</TD>
                <TD style={{ fontFamily: "monospace", color: "#0ea5e9", fontWeight: 700 }}>{r.next}</TD>
                <TD align="right">{r.digits}</TD>
              </tr>
            ))}
          </tbody>
        </Tbl>
      </div>
    </div>
  );
};

// ─── DETAIL PAGES ─────────────────────────────────────────────────────────────

// GL Entry Detail
const GLDetail = ({ data, onBack }) => (
  <div style={{ padding: 24, maxWidth: 900 }}>
    <PageHeader title={`Journal Entry ${data.id}`} subtitle={`${data.docType} · ${data.period} · ${fmtDate(data.date)}`} onBack={onBack}
      actions={<><Btn icon={Printer} variant="ghost">Print</Btn>{data.status === "Draft" && <Btn icon={CheckCircle} variant="primary">Post Document</Btn>}</>} />
    <div style={{ padding: "0 0 24px" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
        <SectionCard title="Document Header">
          <InfoGrid cols={2} items={[
            ["Document Number", data.id, true], ["Document Type", data.docType, true],
            ["Fiscal Period", data.period], ["Posting Date", fmtDate(data.date)],
            ["Currency", data.currency], ["Status", data.status],
            ["Description", data.description], ["Cost Center", data.costCenter || "–", true],
          ]} />
        </SectionCard>
        <SectionCard title="Posting Summary">
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 0", borderBottom: "1px solid #f1f5f9" }}>
              <span style={{ fontSize: 13, color: "#6b7280" }}>Total Debit</span>
              <span style={{ fontFamily: "monospace", fontWeight: 700, color: "#0ea5e9", fontSize: 18 }}>{fmt(data.debit, data.currency)}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 0", borderBottom: "1px solid #f1f5f9" }}>
              <span style={{ fontSize: 13, color: "#6b7280" }}>Total Credit</span>
              <span style={{ fontFamily: "monospace", fontWeight: 700, color: "#ef4444", fontSize: 18 }}>{fmt(data.credit, data.currency)}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 0" }}>
              <span style={{ fontSize: 13, fontWeight: 700 }}>Balance</span>
              <span style={{ fontFamily: "monospace", fontWeight: 700, color: data.debit - data.credit === 0 ? "#166534" : "#ef4444", fontSize: 16 }}>{fmt(data.debit - data.credit, data.currency)}</span>
            </div>
            <Badge status={data.debit - data.credit === 0 ? "Posted" : "Draft"}>{data.debit - data.credit === 0 ? "✓ Balanced" : "⚠ Unbalanced"}</Badge>
          </div>
        </SectionCard>
      </div>
      <SectionCard title="Line Items – Double Entry View">
        <Tbl>
          <THead cols={["Line","Account","Account Name","Cost Center","Text","Debit","Credit"]} />
          <tbody>
            {(data.lines || []).map((l, i) => (
              <tr key={i} style={{ background: i % 2 === 0 ? "#fafafa" : "#fff" }}>
                <TD style={{ fontFamily: "monospace", color: "#6b7280" }}>{l.no}</TD>
                <TD style={{ fontFamily: "monospace", fontWeight: 700, color: "#0ea5e9" }}>{l.account}</TD>
                <TD>{l.accountName}</TD>
                <TD style={{ fontFamily: "monospace", fontSize: 11 }}>{l.costCenter || "–"}</TD>
                <TD style={{ color: "#6b7280", fontSize: 12 }}>{l.text}</TD>
                <TD align="right" style={{ fontWeight: 600, color: l.debit > 0 ? "#0ea5e9" : "#9ca3af" }}>{l.debit > 0 ? fmt(l.debit, data.currency) : "–"}</TD>
                <TD align="right" style={{ fontWeight: 600, color: l.credit > 0 ? "#ef4444" : "#9ca3af" }}>{l.credit > 0 ? fmt(l.credit, data.currency) : "–"}</TD>
              </tr>
            ))}
          </tbody>
        </Tbl>
      </SectionCard>
    </div>
  </div>
);

// PO Detail
const PODetail = ({ data, onBack }) => {
  const [tab, setTab] = useState("Line Items");
  const [approvals, setApprovals] = useState(data.approvals);
  const [comment, setComment] = useState("");
  const totalDelivered = data.lines.reduce((a, l) => a + l.grQty * l.unitPrice, 0);
  const totalOpen = data.lines.reduce((a, l) => a + l.openQty * l.unitPrice, 0);

  const approve = (level, action) => {
    setApprovals(ap => ap.map(a => a.level === level ? { ...a, status: action, date: new Date().toLocaleString("en-SG"), comments: comment } : a));
    setComment("");
  };

  return (
    <div style={{ padding: 24 }}>
      <PageHeader title={`Purchase Order ${data.id}`} subtitle={`${data.vendor} · ${fmtDate(data.date)} · ${data.currency}`} onBack={onBack}
        actions={<>
          <Btn icon={Printer} variant="ghost">Print</Btn>
          <Btn icon={Mail} variant="ghost">Send to Vendor</Btn>
          {data.status !== "Received" && <Btn icon={CheckSquare} variant="primary">Post GR</Btn>}
        </>} />

      <div style={{ padding: "0 0 24px" }}>
        {/* KPI Row */}
        <div style={{ display: "flex", gap: 16, marginBottom: 20 }}>
          <Stat label="PO Total" value={fmt(data.total, data.currency)} />
          <Stat label="Delivered Value" value={fmt(totalDelivered, data.currency)} color="#166534" />
          <Stat label="Open Value" value={fmt(totalOpen, data.currency)} color={totalOpen > 0 ? "#92400e" : "#166534"} />
          <Stat label="Approval Status" value={data.approvalStatus} color="#0ea5e9" />
        </div>

        {/* Header info */}
        <SectionCard title="PO Header">
          <InfoGrid cols={4} items={[
            ["PO Number", data.id, true], ["Vendor", data.vendor],
            ["Vendor ID", data.vendorId, true], ["Payment Terms", data.paymentTerm],
            ["Order Date", fmtDate(data.date)], ["Delivery Date", fmtDate(data.deliveryDate)],
            ["Currency", data.currency], ["Status", data.status],
          ]} />
        </SectionCard>

        <Tabs tabs={["Line Items", "Approval Trail", "GR History", "3-Way Match"]} active={tab} onChange={setTab} />

        {tab === "Line Items" && (
          <SectionCard title="Line Items">
            <Tbl>
              <THead cols={["Pos","Material","Description","Qty","UOM","Unit Price","Net Amount","Delivery","GR Qty","Open Qty","Status"]} />
              <tbody>
                {data.lines.map((l, i) => (
                  <tr key={i}>
                    <TD style={{ fontFamily: "monospace", color: "#6b7280" }}>{l.pos}</TD>
                    <TD style={{ fontFamily: "monospace", fontWeight: 600, color: "#0ea5e9" }}>{l.material}</TD>
                    <TD>{l.description}</TD>
                    <TD align="right">{fmtN(l.qty)}</TD><TD>{l.uom}</TD>
                    <TD align="right">{fmtN(l.unitPrice)}</TD>
                    <TD align="right" style={{ fontWeight: 700 }}>{fmt(l.netAmt, data.currency)}</TD>
                    <TD>{fmtDate(l.deliveryDate)}</TD>
                    <TD align="right" style={{ color: "#166534", fontWeight: 600 }}>{fmtN(l.grQty)}</TD>
                    <TD align="right" style={{ color: l.openQty > 0 ? "#92400e" : "#6b7280" }}>{fmtN(l.openQty)}</TD>
                    <TD><Badge status={l.status} /></TD>
                  </tr>
                ))}
              </tbody>
            </Tbl>
            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 12, padding: "12px 0", borderTop: "2px solid #e8ecf0" }}>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 13, color: "#6b7280", marginBottom: 4 }}>PO Total</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: "#0f172a", fontFamily: "monospace" }}>{fmt(data.total, data.currency)}</div>
              </div>
            </div>
          </SectionCard>
        )}

        {tab === "Approval Trail" && (
          <SectionCard title="Approval Workflow">
            {approvals.map((a, i) => (
              <div key={i} style={{ display: "flex", gap: 20, padding: "16px 0", borderBottom: i < approvals.length - 1 ? "1px solid #f1f5f9" : "none" }}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                  <div style={{ width: 36, height: 36, borderRadius: "50%", background: a.status === "Approved" ? "#dcfce7" : a.status === "Rejected" ? "#fee2e2" : "#f1f5f9", display: "flex", alignItems: "center", justifyContent: "center", border: `2px solid ${a.status === "Approved" ? "#10b981" : a.status === "Rejected" ? "#ef4444" : "#d1d5db"}` }}>
                    {a.status === "Approved" ? <CheckCircle size={18} color="#10b981" /> : a.status === "Rejected" ? <XCircle size={18} color="#ef4444" /> : <Clock size={18} color="#94a3b8" />}
                  </div>
                  {i < approvals.length - 1 && <div style={{ width: 2, height: 40, background: a.status === "Approved" ? "#10b981" : "#e8ecf0" }} />}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                      <span style={{ fontWeight: 700, fontSize: 13 }}>{a.level} – {a.approver}</span>
                      <span style={{ fontSize: 12, color: "#6b7280", marginLeft: 8 }}>{a.role}</span>
                    </div>
                    <ApprovalBadge status={a.status} />
                  </div>
                  {a.date && <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 4 }}>{a.date}</div>}
                  {a.comments && <div style={{ fontSize: 12, color: "#374151", marginTop: 6, background: "#f8fafc", padding: "6px 10px", borderRadius: 6, borderLeft: "3px solid #0ea5e9" }}>{a.comments}</div>}
                  {a.status === "Pending" && (
                    <div style={{ marginTop: 10, display: "flex", gap: 8, alignItems: "flex-end" }}>
                      <div style={{ flex: 1 }}><label style={S.label}>Comment (optional)</label><Input value={comment} onChange={setComment} placeholder="Add comment…" /></div>
                      <Btn icon={CheckSquare} variant="success" onClick={() => approve(a.level, "Approved")}>Approve</Btn>
                      <Btn icon={XCircle} variant="danger" onClick={() => approve(a.level, "Rejected")}>Reject</Btn>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </SectionCard>
        )}

        {tab === "GR History" && (
          <SectionCard title="Goods Receipt History">
            {data.grHistory.length === 0 ? (
              <div style={{ color: "#9ca3af", fontSize: 13, padding: 20, textAlign: "center" }}>No goods receipts posted yet</div>
            ) : (
              <Tbl>
                <THead cols={["GR Number","Posting Date","Qty","UOM","Amount","Posted By"]} />
                <tbody>
                  {data.grHistory.map((g, i) => (
                    <tr key={i}>
                      <TD style={{ fontFamily: "monospace", fontWeight: 600, color: "#0ea5e9" }}>{g.grNo}</TD>
                      <TD>{fmtDate(g.postingDate)}</TD>
                      <TD align="right">{fmtN(g.qty)}</TD><TD>{g.uom}</TD>
                      <TD align="right" style={{ fontWeight: 700 }}>{fmt(g.amount, data.currency)}</TD>
                      <TD>{g.postedBy}</TD>
                    </tr>
                  ))}
                </tbody>
              </Tbl>
            )}
          </SectionCard>
        )}

        {tab === "3-Way Match" && (
          <SectionCard title="3-Way Matching Status">
            {M.threeWay.filter(t => t.po === data.id).map((t, i) => (
              <div key={i} style={{ background: "#f8fafc", borderRadius: 10, padding: 20, marginBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
                  <span style={{ fontWeight: 700, fontSize: 14 }}>{t.id}</span>
                  <Badge status={t.status} />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
                  {[["Purchase Order", t.po, t.poAmt, true], ["Goods Receipt", t.gr ?? "Pending", t.grAmt, !!t.gr], ["Vendor Invoice", t.invoice ?? "Pending", t.invAmt, !!t.invoice]].map(([label, ref, amt, ok]) => (
                    <div key={label} style={{ background: "#fff", border: `2px solid ${ok ? "#10b981" : "#e8ecf0"}`, borderRadius: 8, padding: 14, textAlign: "center" }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: "#6b7280", marginBottom: 6 }}>{label}</div>
                      <div style={{ fontFamily: "monospace", fontSize: 12, color: "#0ea5e9", marginBottom: 4 }}>{ref}</div>
                      <div style={{ fontWeight: 800, fontSize: 16, color: ok ? "#166534" : "#9ca3af" }}>{amt != null ? fmt(amt, data.currency) : "–"}</div>
                      {ok ? <CheckCircle size={14} color="#10b981" style={{ marginTop: 4 }} /> : <Clock size={14} color="#94a3b8" style={{ marginTop: 4 }} />}
                    </div>
                  ))}
                </div>
                {t.variance > 0 && <div style={{ marginTop: 12, background: "#fff7ed", border: "1px solid #f59e0b", borderRadius: 6, padding: "8px 12px", fontSize: 12, color: "#92400e" }}>⚠ Price variance of {fmt(t.variance, data.currency)} detected between PO and invoice. Requires finance approval to proceed.</div>}
              </div>
            ))}
            {M.threeWay.filter(t => t.po === data.id).length === 0 && <div style={{ color: "#9ca3af", fontSize: 13, padding: 20, textAlign: "center" }}>No matching records found for this PO</div>}
          </SectionCard>
        )}
      </div>
    </div>
  );
};

// Sales Order Detail
const SODetail = ({ data, onBack }) => {
  const [tab, setTab] = useState("Line Items");
  return (
    <div style={{ padding: 24 }}>
      <PageHeader title={`Sales Order ${data.id}`} subtitle={`${data.customer} · ${fmtDate(data.date)}`} onBack={onBack}
        actions={<>
          <Btn icon={Printer} variant="ghost">Print</Btn>
          <Btn icon={Truck} variant="ghost">Create Delivery</Btn>
          <Btn icon={Receipt} variant="primary">Create Invoice</Btn>
        </>} />

      <div style={{ padding: "0 0 24px" }}>
        <div style={{ display: "flex", gap: 16, marginBottom: 20 }}>
          <Stat label="Order Value" value={fmt(data.total)} />
          <Stat label="Delivered" value={fmt(data.lines.reduce((a, l) => a + l.deliveredQty * l.unitPrice, 0))} color="#166534" />
          <Stat label="Open Value" value={fmt(data.lines.reduce((a, l) => a + l.openQty * l.unitPrice, 0))} color="#92400e" />
          <Stat label="Billing Status" value={data.billingStatus} color="#0ea5e9" />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
          <SectionCard title="Order Header">
            <InfoGrid cols={2} items={[
              ["SO Number", data.id, true], ["Customer", data.customer],
              ["Order Date", fmtDate(data.date)], ["Delivery Date", fmtDate(data.deliveryDate)],
              ["Payment Terms", data.paymentTerm], ["Currency", data.currency],
              ["Status", data.status], ["Billing Status", data.billingStatus],
            ]} />
          </SectionCard>
          <SectionCard title="Financial Summary">
            <div style={{ fontSize: 13, color: "#6b7280", marginBottom: 12 }}>Value breakdown</div>
            {[["Subtotal", data.subtotal], ["GST (9%)", data.tax ?? 0], ["Total", data.total]].map(([l, v], i) => (
              <div key={l} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderTop: i > 0 ? "1px solid #f1f5f9" : "none", fontWeight: l === "Total" ? 800 : 400, fontSize: l === "Total" ? 17 : 13, color: l === "Total" ? "#0f172a" : "#374151" }}>
                <span>{l}</span><span style={{ fontFamily: "monospace" }}>{fmt(v)}</span>
              </div>
            ))}
          </SectionCard>
        </div>

        <Tabs tabs={["Line Items", "Deliveries", "Invoices"]} active={tab} onChange={setTab} />

        {tab === "Line Items" && (
          <SectionCard title="Order Line Items">
            <Tbl>
              <THead cols={["Pos","Material","Description","Qty","UOM","List Price","Discount","Unit Price","Net Amount","Delivered","Open","Status"]} />
              <tbody>
                {data.lines.map((l, i) => (
                  <tr key={i}>
                    <TD style={{ fontFamily: "monospace", color: "#6b7280" }}>{l.pos}</TD>
                    <TD style={{ fontFamily: "monospace", fontWeight: 600, color: "#0ea5e9" }}>{l.material}</TD>
                    <TD>{l.description}</TD>
                    <TD align="right">{fmtN(l.qty)}</TD><TD>{l.uom}</TD>
                    <TD align="right" style={{ color: "#9ca3af", textDecoration: l.discount > 0 ? "line-through" : "none" }}>{fmtN(l.listPrice)}</TD>
                    <TD align="right" style={{ color: "#166534" }}>{l.discount > 0 ? `-${l.discount}%` : "–"}</TD>
                    <TD align="right" style={{ fontWeight: 600 }}>{fmtN(l.unitPrice)}</TD>
                    <TD align="right" style={{ fontWeight: 700 }}>{fmt(l.netAmt)}</TD>
                    <TD align="right" style={{ color: "#166534" }}>{fmtN(l.deliveredQty)}</TD>
                    <TD align="right" style={{ color: l.openQty > 0 ? "#92400e" : "#6b7280" }}>{fmtN(l.openQty)}</TD>
                    <TD><Badge status={l.status} /></TD>
                  </tr>
                ))}
              </tbody>
            </Tbl>
          </SectionCard>
        )}

        {tab === "Deliveries" && (
          <SectionCard title="Delivery Documents">
            {data.deliveries.length === 0 ? (
              <div style={{ color: "#9ca3af", fontSize: 13, padding: 20, textAlign: "center" }}>No deliveries created yet</div>
            ) : data.deliveries.map((d, i) => (
              <div key={i} style={{ border: "1px solid #e8ecf0", borderRadius: 8, padding: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                  <span style={{ fontWeight: 700, color: "#0ea5e9", fontFamily: "monospace" }}>{d.id}</span>
                  <Badge status={d.status} />
                </div>
                <InfoGrid cols={3} items={[
                  ["Carrier", d.carrier], ["Tracking Number", d.tracking, true],
                  ["Items", d.items], ["Shipped Date", fmtDate(d.date)], ["Delivered Date", fmtDate(d.deliveredDate)],
                ]} />
              </div>
            ))}
          </SectionCard>
        )}

        {tab === "Invoices" && (
          <SectionCard title="Billing Documents">
            {data.invoices.length === 0 ? (
              <div style={{ color: "#9ca3af", fontSize: 13, padding: 20, textAlign: "center" }}>No invoices generated yet</div>
            ) : (
              <Tbl>
                <THead cols={["Invoice No","Invoice Date","Due Date","Amount","Status"]} />
                <tbody>
                  {data.invoices.map((inv, i) => (
                    <tr key={i}>
                      <TD style={{ fontFamily: "monospace", fontWeight: 700, color: "#0ea5e9" }}>{inv.id}</TD>
                      <TD>{fmtDate(inv.date)}</TD>
                      <TD>{fmtDate(inv.dueDate)}</TD>
                      <TD align="right" style={{ fontWeight: 700 }}>{fmt(inv.amount)}</TD>
                      <TD><Badge status={inv.status} /></TD>
                    </tr>
                  ))}
                </tbody>
              </Tbl>
            )}
          </SectionCard>
        )}
      </div>
    </div>
  );
};

// Invoice Detail – PDF preview
const InvoiceDetail = ({ data, onBack }) => {
  const [paid, setPaid] = useState(!!data.paidDate);
  return (
    <div style={{ padding: 24 }}>
      <PageHeader title={`Invoice ${data.id}`} subtitle={`${data.customer} · ${fmtDate(data.date)}`} onBack={onBack}
        actions={<>
          <Btn icon={Printer} variant="ghost">Print PDF</Btn>
          <Btn icon={Mail} variant="ghost">Send Email</Btn>
          {!paid && <Btn icon={CreditCard} variant="primary" onClick={() => setPaid(true)}>Record Payment</Btn>}
          {paid && <span style={{ color: "#166534", fontWeight: 700, fontSize: 13, display: "flex", alignItems: "center", gap: 6 }}><CheckCircle size={14} />Paid</span>}
        </>} />

      <div style={{ padding: "0 0 24px" }}>
        {/* PDF-style invoice */}
        <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #e8ecf0", padding: 40, maxWidth: 780, boxShadow: "0 4px 24px rgba(0,0,0,0.06)" }}>
          {/* Invoice header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 40 }}>
            <div>
              <div style={{ fontWeight: 900, fontSize: 26, color: "#0f172a", letterSpacing: -1 }}>ERP SUITE PTE LTD</div>
              <div style={{ fontSize: 12, color: "#6b7280", marginTop: 4 }}>1 Business Hub, #08-01, Singapore 123456</div>
              <div style={{ fontSize: 12, color: "#6b7280" }}>GST Reg No: 200912345K</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 28, fontWeight: 900, color: "#0ea5e9", letterSpacing: -1 }}>TAX INVOICE</div>
              <div style={{ fontFamily: "monospace", fontWeight: 700, fontSize: 18, color: "#0f172a", marginTop: 4 }}>{data.id}</div>
              <div style={{ fontSize: 12, color: "#6b7280", marginTop: 4 }}>Date: {fmtDate(data.date)}</div>
              <div style={{ fontSize: 12, color: "#6b7280" }}>Due: {fmtDate(data.dueDate)}</div>
            </div>
          </div>

          {/* Bill to */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 40, marginBottom: 32 }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8 }}>Bill To</div>
              <div style={{ fontWeight: 700, fontSize: 14, color: "#0f172a" }}>{data.customer}</div>
              <div style={{ fontSize: 12, color: "#6b7280", marginTop: 4, lineHeight: 1.6 }}>{data.address}</div>
            </div>
            <div style={{ background: "#f8fafc", borderRadius: 8, padding: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ fontSize: 12, color: "#6b7280" }}>Currency</span>
                <span style={{ fontWeight: 700, fontSize: 12 }}>{data.currency}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ fontSize: 12, color: "#6b7280" }}>Payment Status</span>
                <Badge status={paid ? "Posted" : data.status}>{paid ? "Paid" : data.status}</Badge>
              </div>
              {data.soRef && <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontSize: 12, color: "#6b7280" }}>SO Reference</span>
                <span style={{ fontFamily: "monospace", fontSize: 12, color: "#0ea5e9", fontWeight: 700 }}>{data.soRef}</span>
              </div>}
            </div>
          </div>

          {/* Line items */}
          <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: 24 }}>
            <thead>
              <tr style={{ background: "#0f172a" }}>
                {["#","Description","Qty","UOM","Unit Price","Amount"].map((h, i) => (
                  <th key={i} style={{ padding: "10px 14px", color: "#fff", fontSize: 11, fontWeight: 700, textAlign: i > 2 ? "right" : "left", textTransform: "uppercase", letterSpacing: "0.05em" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.lines.map((l, i) => (
                <tr key={i} style={{ borderBottom: "1px solid #f1f5f9", background: i % 2 === 0 ? "#fff" : "#fafafa" }}>
                  <td style={{ padding: "12px 14px", fontSize: 12, color: "#6b7280" }}>{l.pos}</td>
                  <td style={{ padding: "12px 14px", fontSize: 13, fontWeight: 500, color: "#0f172a" }}>{l.description}</td>
                  <td style={{ padding: "12px 14px", fontSize: 13, textAlign: "right" }}>{fmtN(l.qty)}</td>
                  <td style={{ padding: "12px 14px", fontSize: 12, color: "#6b7280" }}>{l.uom}</td>
                  <td style={{ padding: "12px 14px", fontSize: 13, textAlign: "right", fontFamily: "monospace" }}>{fmtN(l.unitPrice)}</td>
                  <td style={{ padding: "12px 14px", fontSize: 13, textAlign: "right", fontWeight: 700, fontFamily: "monospace" }}>{fmt(l.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Totals */}
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <div style={{ width: 280 }}>
              {[["Subtotal", data.subtotal], ["GST (0%)", 0]].map(([l, v]) => (
                <div key={l} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", fontSize: 13, color: "#374151" }}>
                  <span>{l}</span><span style={{ fontFamily: "monospace" }}>{fmt(v)}</span>
                </div>
              ))}
              <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 16px", background: "#0f172a", borderRadius: 8, marginTop: 8 }}>
                <span style={{ fontWeight: 800, fontSize: 15, color: "#fff" }}>TOTAL DUE</span>
                <span style={{ fontFamily: "monospace", fontWeight: 800, fontSize: 18, color: "#38bdf8" }}>{fmt(data.total, data.currency)}</span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div style={{ marginTop: 40, paddingTop: 20, borderTop: "1px solid #e8ecf0", fontSize: 11, color: "#9ca3af", lineHeight: 1.8 }}>
            <div style={{ fontWeight: 700, color: "#374151", marginBottom: 4 }}>Payment Instructions</div>
            <div>Bank: DBS Bank Ltd · Account Name: ERP Suite Pte Ltd · Account No: 012-345678-9</div>
            <div>PayNow: UEN 200912345K · Please quote invoice number as payment reference.</div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Asset Detail – depreciation schedule
const AssetDetail = ({ data, onBack }) => {
  const [tab, setTab] = useState("Overview");
  const years = [];
  let cost = data.cost;
  let accum = 0;
  const startYear = new Date(data.acquisitionDate).getFullYear();
  for (let y = startYear; y <= startYear + Math.ceil(100 / data.deprRate); y++) {
    const annual = Math.min(Math.round(cost * data.deprRate / 100), cost - accum);
    if (annual <= 0) break;
    accum += annual;
    years.push({ year: y, openNBV: cost - (accum - annual), depreciation: annual, accumDepr: accum, closeNBV: cost - accum });
  }
  return (
    <div style={{ padding: 24 }}>
      <PageHeader title={data.description} subtitle={`Asset ${data.id} · ${data.class}`} onBack={onBack}
        actions={<><Btn icon={Edit2} variant="ghost">Edit</Btn><Btn icon={Receipt} variant="primary">Post Depreciation</Btn></>} />

      <div style={{ padding: "0 0 24px" }}>
        <div style={{ display: "flex", gap: 16, marginBottom: 20 }}>
          <Stat label="Acquisition Cost" value={fmt(data.cost)} />
          <Stat label="Accumulated Depreciation" value={fmt(data.accumDepr)} color="#ef4444" />
          <Stat label="Net Book Value" value={fmt(data.netBook)} color="#0ea5e9" />
          <Stat label="Useful Life" value={`${data.usefulLife} years`} />
        </div>

        <SectionCard title="Asset Master Data">
          <InfoGrid cols={4} items={[
            ["Asset Number", data.id, true], ["Description", data.description],
            ["Asset Class", data.class], ["Acquisition Date", fmtDate(data.acquisitionDate)],
            ["Cost Center", "CC-ADM-01", true], ["Vendor / Supplier", "TechCore Systems"],
            ["Depreciation Rate", `${data.deprRate}% p.a.`], ["Method", "Straight-Line (SLM)"],
            ["Status", data.status], ["Depreciation Area", "01 – Book Depreciation"],
          ]} />
        </SectionCard>

        <Tabs tabs={["Overview", "Depreciation Schedule", "Postings"]} active={tab} onChange={setTab} />

        {tab === "Overview" && (
          <SectionCard title="Depreciation Progress">
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#6b7280", marginBottom: 6 }}>
                <span>Depreciated</span><span>{Math.round((data.accumDepr / data.cost) * 100)}%</span>
              </div>
              <div style={{ height: 12, background: "#f1f5f9", borderRadius: 6 }}>
                <div style={{ height: "100%", borderRadius: 6, background: "linear-gradient(90deg, #0ea5e9, #06b6d4)", width: `${Math.min((data.accumDepr / data.cost) * 100, 100)}%` }} />
              </div>
            </div>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={years.slice(0, 10)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="year" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `${(v / 1000).toFixed(0)}K`} />
                <Tooltip formatter={v => fmt(v)} />
                <Area type="monotone" dataKey="closeNBV" fill="#e0f2fe" stroke="#0ea5e9" strokeWidth={2} name="Net Book Value" />
                <Area type="monotone" dataKey="accumDepr" fill="#fee2e2" stroke="#ef4444" strokeWidth={1} name="Accumulated Depreciation" />
              </AreaChart>
            </ResponsiveContainer>
          </SectionCard>
        )}

        {tab === "Depreciation Schedule" && (
          <SectionCard title="Annual Depreciation Schedule">
            <Tbl>
              <THead cols={["Year","Opening NBV","Annual Depreciation","Accumulated Depreciation","Closing NBV"]} />
              <tbody>
                {years.map((y, i) => (
                  <tr key={i} style={{ background: y.year === new Date().getFullYear() ? "#eff6ff" : "transparent", fontWeight: y.year === new Date().getFullYear() ? 700 : 400 }}>
                    <TD>{y.year}{y.year === new Date().getFullYear() && <span style={{ fontSize: 10, color: "#0ea5e9", marginLeft: 6 }}>← Current</span>}</TD>
                    <TD align="right">{fmt(y.openNBV)}</TD>
                    <TD align="right" style={{ color: "#ef4444" }}>{fmt(y.depreciation)}</TD>
                    <TD align="right" style={{ color: "#f59e0b" }}>{fmt(y.accumDepr)}</TD>
                    <TD align="right" style={{ fontWeight: 700 }}>{fmt(y.closeNBV)}</TD>
                  </tr>
                ))}
              </tbody>
            </Tbl>
          </SectionCard>
        )}

        {tab === "Postings" && (
          <SectionCard title="Depreciation Postings">
            <Tbl>
              <THead cols={["Period","Posting Date","Doc No","Amount","Status"]} />
              <tbody>
                {["P1/2024","P2/2024","P3/2024","P4/2024","P5/2024","P6/2024"].map((p, i) => (
                  <tr key={i}>
                    <TD>{p}</TD><TD>{fmtDate(`2024-0${i+1}-30`)}</TD>
                    <TD style={{ fontFamily: "monospace", color: "#0ea5e9" }}>{1000820 + i}</TD>
                    <TD align="right" style={{ color: "#ef4444" }}>{fmt(Math.round(data.cost * data.deprRate / 100 / 12))}</TD>
                    <TD><Badge status="Posted" /></TD>
                  </tr>
                ))}
              </tbody>
            </Tbl>
          </SectionCard>
        )}
      </div>
    </div>
  );
};

// Vendor Detail
const VendorDetail = ({ data, onBack }) => {
  const vendorPOs = M.pos.filter(p => p.vendorId === data.id);
  return (
    <div style={{ padding: 24 }}>
      <PageHeader title={data.name} subtitle={`${data.id} · ${data.type} · ${data.country}`} onBack={onBack}
        actions={<><Btn icon={Edit2} variant="ghost">Edit</Btn><Btn icon={Plus} variant="primary">New PO</Btn></>} />

      <div style={{ padding: "0 0 24px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
          <SectionCard title="Vendor Master Data">
            <InfoGrid cols={2} items={[
              ["Vendor ID", data.id, true], ["Company Name", data.name],
              ["Type", data.type], ["Country", data.country],
              ["Currency", data.currency], ["Payment Terms", data.paymentTerm],
              ["Tax Registration", data.taxReg, true], ["Status", data.status],
            ]} />
            <div style={{ borderTop: "1px solid #f1f5f9", paddingTop: 12, marginTop: 4 }}>
              <div style={S.label}>Contact Information</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}><User size={13} color="#6b7280" />{data.contact}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}><Mail size={13} color="#6b7280" /><a href={`mailto:${data.email}`} style={{ color: "#0ea5e9", textDecoration: "none" }}>{data.email}</a></div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}><Phone size={13} color="#6b7280" />{data.phone}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}><MapPin size={13} color="#6b7280" />{data.address}</div>
              </div>
            </div>
          </SectionCard>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <SectionCard title="Performance Rating">
              <div style={{ display: "flex", gap: 4, marginBottom: 12 }}>
                {Array.from({ length: 5 }, (_, i) => <Star key={i} size={24} fill={i < data.rating ? "#f59e0b" : "none"} color={i < data.rating ? "#f59e0b" : "#d1d5db"} />)}
                <span style={{ fontWeight: 700, fontSize: 18, marginLeft: 8 }}>{data.rating}.0 / 5.0</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {[["On-time delivery", 4], ["Quality compliance", 5], ["Price competitiveness", 3], ["Responsiveness", 4]].map(([label, score]) => (
                  <div key={label} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <span style={{ fontSize: 12, color: "#6b7280", width: 160 }}>{label}</span>
                    <div style={{ flex: 1, height: 6, background: "#f1f5f9", borderRadius: 3 }}>
                      <div style={{ width: `${score * 20}%`, height: "100%", background: "#0ea5e9", borderRadius: 3 }} />
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 700, width: 24 }}>{score}</span>
                  </div>
                ))}
              </div>
            </SectionCard>
            <SectionCard title="Credit & Financials">
              <InfoGrid cols={2} items={[
                ["Credit Limit", fmt(data.creditLimit)], ["YTD Purchases", fmt(vendorPOs.reduce((a, p) => a + p.total, 0))],
                ["Open POs", vendorPOs.filter(p => p.status !== "Received").length.toString()], ["Payment Terms", data.paymentTerm],
              ]} />
            </SectionCard>
          </div>
        </div>

        <SectionCard title="Purchase Order History">
          {vendorPOs.length === 0 ? (
            <div style={{ color: "#9ca3af", fontSize: 13, padding: 20, textAlign: "center" }}>No purchase orders found</div>
          ) : (
            <Tbl>
              <THead cols={["PO Number","Date","Delivery Date","Total","Status","Approval"]} />
              <tbody>
                {vendorPOs.map((p, i) => (
                  <tr key={i}>
                    <TD style={{ fontFamily: "monospace", fontWeight: 700, color: "#0ea5e9" }}>{p.id}</TD>
                    <TD>{fmtDate(p.date)}</TD><TD>{fmtDate(p.deliveryDate)}</TD>
                    <TD align="right" style={{ fontWeight: 700 }}>{fmt(p.total, p.currency)}</TD>
                    <TD><Badge status={p.status} /></TD>
                    <TD><ApprovalBadge status={p.approvalStatus === "Approved" ? "Approved" : "Pending"} /></TD>
                  </tr>
                ))}
              </tbody>
            </Tbl>
          )}
        </SectionCard>
      </div>
    </div>
  );
};

// ─── FORM PAGES ───────────────────────────────────────────────────────────────

const NewPOForm = ({ onBack }) => {
  const [form, setForm] = useState({ vendor: "V-001", date: "2024-07-12", deliveryDate: "2024-08-12", currency: "SGD", paymentTerm: "Net 30", notes: "" });
  const [lines, setLines] = useState([{ material: "MAT-1001", description: "Steel Sheet Grade A", qty: "", uom: "KG", unitPrice: "3.85" }]);
  const [submitted, setSubmitted] = useState(false);
  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const addLine = () => setLines(l => [...l, { material: "", description: "", qty: "", uom: "PCS", unitPrice: "" }]);
  const removeLine = (i) => setLines(l => l.filter((_, idx) => idx !== i));
  const updateLine = (i, k, v) => setLines(l => l.map((x, idx) => idx === i ? { ...x, [k]: v } : x));

  const total = lines.reduce((a, l) => a + (parseFloat(l.qty) || 0) * (parseFloat(l.unitPrice) || 0), 0);
  const vendor = M.vendors.find(v => v.id === form.vendor);

  if (submitted) return (
    <div style={{ padding: 24, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, minHeight: 400 }}>
      <div style={{ width: 64, height: 64, borderRadius: "50%", background: "#dcfce7", display: "flex", alignItems: "center", justifyContent: "center" }}><CheckCircle size={32} color="#10b981" /></div>
      <div style={{ fontWeight: 800, fontSize: 20 }}>Purchase Order Submitted</div>
      <div style={{ fontSize: 13, color: "#6b7280" }}>PO-2024-104 has been created and sent for approval (L1 – Dept Manager)</div>
      <div style={{ display: "flex", gap: 12 }}>
        <Btn icon={Eye} variant="primary" onClick={onBack}>View PO List</Btn>
        <Btn icon={Plus} onClick={() => setSubmitted(false)}>Create Another</Btn>
      </div>
    </div>
  );

  return (
    <div style={{ padding: 24, maxWidth: 960 }}>
      <PageHeader title="New Purchase Order" subtitle="Create a new purchase order for vendor goods or services" onBack={onBack}
        actions={<><Btn icon={Save} variant="ghost">Save Draft</Btn><Btn icon={Send} variant="primary" onClick={() => setSubmitted(true)}>Submit for Approval</Btn></>} />

      <div style={{ padding: "0 0 24px" }}>
        <SectionCard title="PO Header">
          <FormRow cols={3}>
            <FormField label="Vendor *">
              <Select value={form.vendor} onChange={v => f("vendor", v)} options={M.vendors.map(v => ({ value: v.id, label: `${v.id} – ${v.name}` }))} />
            </FormField>
            <FormField label="Order Date *"><Input type="date" value={form.date} onChange={v => f("date", v)} /></FormField>
            <FormField label="Requested Delivery Date *"><Input type="date" value={form.deliveryDate} onChange={v => f("deliveryDate", v)} /></FormField>
          </FormRow>
          <FormRow cols={3}>
            <FormField label="Currency">
              <Select value={form.currency} onChange={v => f("currency", v)} options={["SGD","USD","EUR","MYR"]} />
            </FormField>
            <FormField label="Payment Terms">
              <Select value={form.paymentTerm} onChange={v => f("paymentTerm", v)} options={["Net 30","Net 45","Net 60","COD","Advance"]} />
            </FormField>
            <FormField label="Vendor Contact">
              <input readOnly value={vendor ? `${vendor.contact} · ${vendor.email}` : ""} style={{ ...S.input, background: "#f8fafc", color: "#6b7280" }} />
            </FormField>
          </FormRow>
          <FormField label="Notes / Terms">
            <textarea value={form.notes} onChange={e => f("notes", e.target.value)} rows={2} style={{ ...S.input, resize: "vertical" }} placeholder="Additional notes or special instructions…" />
          </FormField>
        </SectionCard>

        <SectionCard title="Line Items" actions={<Btn icon={PlusCircle} variant="primary" onClick={addLine}>Add Line</Btn>}>
          <Tbl>
            <THead cols={["Pos","Material Code","Description","Qty","UOM","Unit Price","Net Amount",""]} />
            <tbody>
              {lines.map((l, i) => (
                <tr key={i}>
                  <TD style={{ fontFamily: "monospace", color: "#6b7280", fontWeight: 700 }}>{(i + 1) * 10}</TD>
                  <TD><Input value={l.material} onChange={v => updateLine(i, "material", v)} placeholder="MAT-XXXX" style={{ width: 120, fontFamily: "monospace" }} /></TD>
                  <TD><Input value={l.description} onChange={v => updateLine(i, "description", v)} placeholder="Description" style={{ width: 200 }} /></TD>
                  <TD><Input type="number" value={l.qty} onChange={v => updateLine(i, "qty", v)} placeholder="0" style={{ width: 80, textAlign: "right" }} /></TD>
                  <TD>
                    <Select value={l.uom} onChange={v => updateLine(i, "uom", v)} options={["PCS","KG","M","LOT","CBM","L","SET"]} />
                  </TD>
                  <TD><Input type="number" value={l.unitPrice} onChange={v => updateLine(i, "unitPrice", v)} placeholder="0.00" style={{ width: 100, textAlign: "right" }} /></TD>
                  <TD align="right" style={{ fontFamily: "monospace", fontWeight: 700 }}>{fmt((parseFloat(l.qty)||0)*(parseFloat(l.unitPrice)||0), form.currency)}</TD>
                  <TD>{lines.length > 1 && <Btn icon={Trash2} variant="danger" onClick={() => removeLine(i)} />}</TD>
                </tr>
              ))}
            </tbody>
          </Tbl>
          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 16, gap: 0 }}>
            <div style={{ width: 280 }}>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", fontSize: 13, color: "#6b7280", borderTop: "1px solid #e8ecf0" }}>
                <span>Subtotal</span><span style={{ fontFamily: "monospace" }}>{fmt(total, form.currency)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", fontSize: 13, color: "#6b7280" }}>
                <span>GST (0%)</span><span style={{ fontFamily: "monospace" }}>{fmt(0)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 16px", background: "#0f172a", borderRadius: 8, marginTop: 4 }}>
                <span style={{ fontWeight: 700, color: "#fff" }}>Total</span>
                <span style={{ fontFamily: "monospace", fontWeight: 800, color: "#38bdf8", fontSize: 16 }}>{fmt(total, form.currency)}</span>
              </div>
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Approval Routing">
          <div style={{ display: "flex", gap: 0 }}>
            {[["L1 – Dept Manager", "Ahmad Razak", "Auto-assigned", true], ["L2 – Finance Controller", "Chen Mei", "If > SGD 10,000", total > 10000], ["L3 – CEO", "Robert Ng", "If > SGD 50,000", total > 50000]].map(([label, name, cond, active], i) => (
              <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                <div style={{ width: 40, height: 40, borderRadius: "50%", background: active ? "#0ea5e9" : "#e8ecf0", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {active ? <CheckCircle size={20} color="#fff" /> : <Lock size={16} color="#94a3b8" />}
                </div>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: active ? "#0f172a" : "#9ca3af" }}>{label}</div>
                  <div style={{ fontSize: 12, color: active ? "#374151" : "#9ca3af" }}>{name}</div>
                  <div style={{ fontSize: 10, color: "#9ca3af" }}>{cond}</div>
                </div>
                {i < 2 && <div style={{ position: "absolute", width: "calc(33% - 40px)", height: 2, background: "#e8ecf0", marginLeft: "33%" }} />}
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </div>
  );
};

const NewJEForm = ({ onBack }) => {
  const [form, setForm] = useState({ docType: "SA", period: "P7/2024", date: "2024-07-12", ref: "", description: "" });
  const [lines, setLines] = useState([
    { account: "", accountName: "", costCenter: "", text: "", debit: "", credit: "" },
    { account: "", accountName: "", costCenter: "", text: "", debit: "", credit: "" },
  ]);
  const [posted, setPosted] = useState(false);
  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const updateLine = (i, k, v) => setLines(l => l.map((x, idx) => idx === i ? { ...x, [k]: v } : x));
  const addLine = () => setLines(l => [...l, { account: "", accountName: "", costCenter: "", text: "", debit: "", credit: "" }]);
  const removeLine = (i) => setLines(l => l.filter((_, idx) => idx !== i));

  const totalDebit = lines.reduce((a, l) => a + (parseFloat(l.debit) || 0), 0);
  const totalCredit = lines.reduce((a, l) => a + (parseFloat(l.credit) || 0), 0);
  const balanced = Math.abs(totalDebit - totalCredit) < 0.01 && totalDebit > 0;

  if (posted) return (
    <div style={{ padding: 24, display: "flex", flexDirection: "column", alignItems: "center", gap: 16, minHeight: 400, justifyContent: "center" }}>
      <div style={{ width: 64, height: 64, borderRadius: "50%", background: "#dcfce7", display: "flex", alignItems: "center", justifyContent: "center" }}><CheckCircle size={32} color="#10b981" /></div>
      <div style={{ fontWeight: 800, fontSize: 20 }}>Document Posted</div>
      <div style={{ fontSize: 13, color: "#6b7280" }}>Journal entry 1000844 has been posted to {form.period}</div>
      <div style={{ display: "flex", gap: 12 }}>
        <Btn icon={Eye} variant="primary" onClick={onBack}>View GL</Btn>
        <Btn icon={Plus} onClick={() => { setPosted(false); setForm({ docType: "SA", period: "P7/2024", date: "2024-07-12", ref: "", description: "" }); setLines([{ account:"",accountName:"",costCenter:"",text:"",debit:"",credit:"" },{ account:"",accountName:"",costCenter:"",text:"",debit:"",credit:"" }]); }}>New Entry</Btn>
      </div>
    </div>
  );

  return (
    <div style={{ padding: 24, maxWidth: 960 }}>
      <PageHeader title="New Journal Entry" subtitle="Post a manual accounting document to the general ledger" onBack={onBack}
        actions={<>
          <Btn icon={Save} variant="ghost">Save Draft</Btn>
          <Btn icon={CheckCircle} variant="primary" disabled={!balanced} onClick={() => setPosted(true)}>Post Document</Btn>
        </>} />

      <div style={{ padding: "0 0 24px" }}>
        <SectionCard title="Document Header">
          <FormRow cols={4}>
            <FormField label="Document Type">
              <Select value={form.docType} onChange={v => f("docType", v)} options={[{value:"SA",label:"SA – Journal Entry"},{value:"KZ",label:"KZ – Vendor Payment"},{value:"DZ",label:"DZ – Customer Receipt"},{value:"AF",label:"AF – Depreciation"},{value:"AA",label:"AA – Asset Posting"}]} />
            </FormField>
            <FormField label="Fiscal Period"><Input value={form.period} onChange={v => f("period", v)} /></FormField>
            <FormField label="Posting Date *"><Input type="date" value={form.date} onChange={v => f("date", v)} /></FormField>
            <FormField label="Reference / Doc No"><Input value={form.ref} onChange={v => f("ref", v)} placeholder="External ref…" /></FormField>
          </FormRow>
          <FormField label="Header Text / Description">
            <Input value={form.description} onChange={v => f("description", v)} placeholder="Brief description of this posting…" />
          </FormField>
        </SectionCard>

        <SectionCard title="Line Items" actions={<Btn icon={PlusCircle} variant="primary" onClick={addLine}>Add Line</Btn>}>
          <Tbl>
            <THead cols={["Line","Account","Account Name","Cost Center","Text","Debit","Credit",""]} />
            <tbody>
              {lines.map((l, i) => (
                <tr key={i}>
                  <TD style={{ fontFamily: "monospace", color: "#6b7280", fontWeight: 700 }}>{i + 1}</TD>
                  <TD><Input value={l.account} onChange={v => updateLine(i, "account", v)} placeholder="e.g. 6100" style={{ width: 80, fontFamily: "monospace" }} /></TD>
                  <TD><Input value={l.accountName} onChange={v => updateLine(i, "accountName", v)} placeholder="Account description" style={{ width: 180 }} /></TD>
                  <TD><Input value={l.costCenter} onChange={v => updateLine(i, "costCenter", v)} placeholder="CC-XXX-XX" style={{ width: 110, fontFamily: "monospace", fontSize: 11 }} /></TD>
                  <TD><Input value={l.text} onChange={v => updateLine(i, "text", v)} placeholder="Line text" style={{ width: 160 }} /></TD>
                  <TD><Input type="number" value={l.debit} onChange={v => updateLine(i, "debit", v)} placeholder="0.00" style={{ width: 110, textAlign: "right", background: l.debit > 0 ? "#eff6ff" : "#fff" }} /></TD>
                  <TD><Input type="number" value={l.credit} onChange={v => updateLine(i, "credit", v)} placeholder="0.00" style={{ width: 110, textAlign: "right", background: l.credit > 0 ? "#fef2f2" : "#fff" }} /></TD>
                  <TD>{lines.length > 2 && <Btn icon={Trash2} variant="danger" onClick={() => removeLine(i)} />}</TD>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr style={{ background: "#f8fafc", borderTop: "2px solid #e8ecf0" }}>
                <td colSpan={5} style={{ padding: "10px 12px", fontWeight: 700, fontSize: 13 }}>Totals</td>
                <td style={{ padding: "10px 12px", textAlign: "right", fontFamily: "monospace", fontWeight: 700, color: "#0ea5e9", fontSize: 15 }}>{fmt(totalDebit)}</td>
                <td style={{ padding: "10px 12px", textAlign: "right", fontFamily: "monospace", fontWeight: 700, color: "#ef4444", fontSize: 15 }}>{fmt(totalCredit)}</td>
                <td />
              </tr>
            </tfoot>
          </Tbl>
          <div style={{ marginTop: 16, padding: 14, borderRadius: 8, background: balanced ? "#dcfce7" : totalDebit > 0 ? "#fee2e2" : "#f8fafc", border: `1px solid ${balanced ? "#10b981" : totalDebit > 0 ? "#ef4444" : "#e8ecf0"}`, display: "flex", alignItems: "center", gap: 10 }}>
            {balanced ? <CheckCircle size={18} color="#10b981" /> : <AlertTriangle size={18} color={totalDebit > 0 ? "#ef4444" : "#94a3b8"} />}
            <span style={{ fontSize: 13, fontWeight: 700, color: balanced ? "#166534" : totalDebit > 0 ? "#991b1b" : "#374151" }}>
              {balanced ? "Document is balanced. Ready to post." : totalDebit > 0 ? `Out of balance by ${fmt(Math.abs(totalDebit - totalCredit))} — debits and credits must be equal.` : "Enter debit and credit amounts above."}
            </span>
          </div>
        </SectionCard>
      </div>
    </div>
  );
};

const NewSOForm = ({ onBack }) => {
  const [form, setForm] = useState({ customer: "C-001", date: "2024-07-12", deliveryDate: "2024-08-12", currency: "SGD", paymentTerm: "Net 30" });
  const [lines, setLines] = useState([{ material: "FG-0010", description: "Industrial Controller Unit X200", qty: "", uom: "PCS", listPrice: "3500", discount: "0" }]);
  const [submitted, setSubmitted] = useState(false);
  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const addLine = () => setLines(l => [...l, { material: "", description: "", qty: "", uom: "PCS", listPrice: "", discount: "0" }]);
  const removeLine = (i) => setLines(l => l.filter((_, idx) => idx !== i));
  const updateLine = (i, k, v) => setLines(l => l.map((x, idx) => idx === i ? { ...x, [k]: v } : x));

  const customers = [{ id: "C-001", name: "PT Maju Jaya" }, { id: "C-002", name: "Sunrise Trading Co" }, { id: "C-003", name: "Metro Construction Grp" }];
  const total = lines.reduce((a, l) => {
    const list = parseFloat(l.listPrice) || 0;
    const disc = parseFloat(l.discount) || 0;
    const qty = parseFloat(l.qty) || 0;
    return a + qty * list * (1 - disc / 100);
  }, 0);

  if (submitted) return (
    <div style={{ padding: 24, display: "flex", flexDirection: "column", alignItems: "center", gap: 16, minHeight: 400, justifyContent: "center" }}>
      <div style={{ width: 64, height: 64, borderRadius: "50%", background: "#dcfce7", display: "flex", alignItems: "center", justifyContent: "center" }}><CheckCircle size={32} color="#10b981" /></div>
      <div style={{ fontWeight: 800, fontSize: 20 }}>Sales Order Created</div>
      <div style={{ fontSize: 13, color: "#6b7280" }}>SO-2024-226 for {customers.find(c => c.id === form.customer)?.name} has been confirmed</div>
      <div style={{ display: "flex", gap: 12 }}>
        <Btn icon={Truck} variant="primary">Create Delivery</Btn>
        <Btn icon={Eye} variant="ghost" onClick={onBack}>Back to Orders</Btn>
      </div>
    </div>
  );

  return (
    <div style={{ padding: 24, maxWidth: 960 }}>
      <PageHeader title="New Sales Order" subtitle="Create a new customer sales order" onBack={onBack}
        actions={<><Btn icon={Save} variant="ghost">Save Draft</Btn><Btn icon={CheckSquare} variant="primary" onClick={() => setSubmitted(true)}>Confirm Order</Btn></>} />

      <div style={{ padding: "0 0 24px" }}>
        <SectionCard title="Order Header">
          <FormRow cols={3}>
            <FormField label="Customer *">
              <Select value={form.customer} onChange={v => f("customer", v)} options={customers.map(c => ({ value: c.id, label: `${c.id} – ${c.name}` }))} />
            </FormField>
            <FormField label="Order Date *"><Input type="date" value={form.date} onChange={v => f("date", v)} /></FormField>
            <FormField label="Requested Delivery Date *"><Input type="date" value={form.deliveryDate} onChange={v => f("deliveryDate", v)} /></FormField>
          </FormRow>
          <FormRow cols={3}>
            <FormField label="Currency">
              <Select value={form.currency} onChange={v => f("currency", v)} options={["SGD","USD","EUR","MYR"]} />
            </FormField>
            <FormField label="Payment Terms">
              <Select value={form.paymentTerm} onChange={v => f("paymentTerm", v)} options={["Net 30","Net 45","Net 60","COD","Advance"]} />
            </FormField>
            <FormField label="Price List">
              <Select value="PL-01" onChange={() => {}} options={[{value:"PL-01",label:"PL-01 – Standard List Price"},{value:"PL-02",label:"PL-02 – Key Account"},{value:"PL-03",label:"PL-03 – Partner Pricing"}]} />
            </FormField>
          </FormRow>
        </SectionCard>

        <SectionCard title="Order Line Items" actions={<Btn icon={PlusCircle} variant="primary" onClick={addLine}>Add Item</Btn>}>
          <Tbl>
            <THead cols={["Pos","Material","Description","Qty","UOM","List Price","Disc %","Net Price","Net Amount",""]} />
            <tbody>
              {lines.map((l, i) => {
                const net = (parseFloat(l.listPrice) || 0) * (1 - (parseFloat(l.discount) || 0) / 100);
                const amt = net * (parseFloat(l.qty) || 0);
                return (
                  <tr key={i}>
                    <TD style={{ fontFamily: "monospace", color: "#6b7280", fontWeight: 700 }}>{(i + 1) * 10}</TD>
                    <TD><Input value={l.material} onChange={v => updateLine(i, "material", v)} placeholder="FG-XXXX" style={{ width: 110, fontFamily: "monospace" }} /></TD>
                    <TD><Input value={l.description} onChange={v => updateLine(i, "description", v)} placeholder="Product name" style={{ width: 180 }} /></TD>
                    <TD><Input type="number" value={l.qty} onChange={v => updateLine(i, "qty", v)} placeholder="0" style={{ width: 70, textAlign: "right" }} /></TD>
                    <TD><Select value={l.uom} onChange={v => updateLine(i, "uom", v)} options={["PCS","KG","SET","LOT","M"]} /></TD>
                    <TD><Input type="number" value={l.listPrice} onChange={v => updateLine(i, "listPrice", v)} placeholder="0.00" style={{ width: 100, textAlign: "right" }} /></TD>
                    <TD><Input type="number" value={l.discount} onChange={v => updateLine(i, "discount", v)} placeholder="0" style={{ width: 60, textAlign: "right" }} /></TD>
                    <TD align="right" style={{ fontFamily: "monospace", fontWeight: 600, color: "#0ea5e9" }}>{fmtN(net)}</TD>
                    <TD align="right" style={{ fontFamily: "monospace", fontWeight: 700 }}>{fmt(amt)}</TD>
                    <TD>{lines.length > 1 && <Btn icon={Trash2} variant="danger" onClick={() => removeLine(i)} />}</TD>
                  </tr>
                );
              })}
            </tbody>
          </Tbl>
          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 16 }}>
            <div style={{ width: 280 }}>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", fontSize: 13, color: "#6b7280", borderTop: "1px solid #e8ecf0" }}>
                <span>Subtotal</span><span style={{ fontFamily: "monospace" }}>{fmt(total)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", fontSize: 13, color: "#6b7280" }}>
                <span>GST (0%)</span><span style={{ fontFamily: "monospace" }}>{fmt(0)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 16px", background: "#0f172a", borderRadius: 8, marginTop: 4 }}>
                <span style={{ fontWeight: 700, color: "#fff" }}>Order Total</span>
                <span style={{ fontFamily: "monospace", fontWeight: 800, color: "#38bdf8", fontSize: 16 }}>{fmt(total, form.currency)}</span>
              </div>
            </div>
          </div>
        </SectionCard>
      </div>
    </div>
  );
};

// ─── PAGES MAP ────────────────────────────────────────────────────────────────
const META = {
  dashboard: { title: "Dashboard", bc: "Home › Dashboard" },
  "fi/gl": { title: "General Ledger", bc: "FI › General Ledger" },
  "fi/ap": { title: "Accounts Payable", bc: "FI › Accounts Payable" },
  "fi/ar": { title: "Accounts Receivable", bc: "FI › Accounts Receivable" },
  "fi/assets": { title: "Asset Accounting", bc: "FI › Asset Register" },
  "fi/bank": { title: "Bank Reconciliation", bc: "FI › Bank Recon" },
  "co/cc": { title: "Cost Centers", bc: "CO › Cost Centers" },
  "co/pc": { title: "Profit Centers", bc: "CO › Profit Centers" },
  "co/io": { title: "Internal Orders", bc: "CO › Internal Orders" },
  "mm/po": { title: "Purchase Orders", bc: "MM › Purchase Orders" },
  "mm/vendors": { title: "Vendor Master", bc: "MM › Vendors" },
  "mm/inv": { title: "Inventory", bc: "MM › Inventory" },
  "mm/gr": { title: "Goods Receipt", bc: "MM › Goods Receipt" },
  "mm/tw": { title: "3-Way Matching", bc: "MM › 3-Way Match" },
  "mm/mrp": { title: "MRP Run", bc: "MM › MRP / Planning" },
  "sd/so": { title: "Sales Orders", bc: "SD › Sales Orders" },
  "sd/inv": { title: "Invoices", bc: "SD › Invoices" },
  "sd/del": { title: "Deliveries", bc: "SD › Deliveries" },
  "sd/pr": { title: "Pricing Conditions", bc: "SD › Pricing" },
  "sd/cr": { title: "Credit Management", bc: "SD › Credit Mgmt" },
  "x/wf": { title: "Approval Workflows", bc: "Admin › Workflows" },
  "x/fx": { title: "Exchange Rates", bc: "Admin › FX Rates" },
  "x/fiscal": { title: "Fiscal Periods", bc: "Admin › Fiscal Periods" },
  "x/docnum": { title: "Document Numbering", bc: "Admin › Doc Numbers" },
};

// ─── APP ROOT ─────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("dashboard");
  const [col, setCol] = useState(false);
  const [period, setPeriod] = useState(7);
  const [subPage, setSubPage] = useState(null); // { type, data }

  const meta = META[page] ?? { title: page };

  // Navigate to list page and clear sub-page
  const navigatePage = (p) => { setPage(p); setSubPage(null); };

  // Open detail or form overlay
  const onDrill = (type, data) => setSubPage({ type, data });
  const onBack = () => setSubPage(null);

  // Props to pass to list pages
  const listProps = { period, onDrill };

  const PAGES = {
    dashboard: <Dashboard />,
    "fi/gl": <GLPage {...listProps} />,
    "fi/ap": <APPage {...listProps} />,
    "fi/ar": <ARPage {...listProps} />,
    "fi/assets": <AssetsPage {...listProps} />,
    "fi/bank": <BankPage />,
    "co/cc": <CCPage />,
    "co/pc": <PCPage />,
    "co/io": <IOPage />,
    "mm/po": <POPage {...listProps} />,
    "mm/vendors": <VendorsPage {...listProps} />,
    "mm/inv": <InvPage />,
    "mm/gr": <GRPage />,
    "mm/tw": <TWPage />,
    "mm/mrp": <MRPPage />,
    "sd/so": <SOPage {...listProps} />,
    "sd/inv": <SDInvoicePage {...listProps} />,
    "sd/del": <DelivPage />,
    "sd/pr": <PricingPage />,
    "sd/cr": <CreditPage />,
    "x/wf": <WFPage />,
    "x/fx": <FXPage />,
    "x/fiscal": <FiscalPage />,
    "x/docnum": <DocNumPage />,
  };

  // Render sub-page if active
  const renderSubPage = () => {
    if (!subPage) return null;
    const props = { data: subPage.data, onBack };
    switch (subPage.type) {
      case "gl-detail": return <GLDetail {...props} />;
      case "po-detail": return <PODetail {...props} />;
      case "so-detail": return <SODetail {...props} />;
      case "invoice-detail": return <InvoiceDetail {...props} />;
      case "asset-detail": return <AssetDetail {...props} />;
      case "vendor-detail": return <VendorDetail {...props} />;
      case "new-po": return <NewPOForm onBack={onBack} />;
      case "new-je": return <NewJEForm onBack={onBack} />;
      case "new-so": return <NewSOForm onBack={onBack} />;
      case "ap-detail": return (
        <div style={{ padding: 24, maxWidth: 700 }}>
          <PageHeader title={`AP Document ${subPage.data.id}`} subtitle={`${subPage.data.vendor} · ${subPage.data.invoice}`} onBack={onBack} actions={<><Btn icon={CheckSquare} variant="primary">Post Payment</Btn></>} />
          <div style={{ padding: "0 0 24px" }}>
            <SectionCard title="Invoice Details">
              <InfoGrid cols={2} items={[
                ["Document Number", subPage.data.id, true], ["Vendor", subPage.data.vendor],
                ["Invoice Number", subPage.data.invoice, true], ["Amount", fmt(subPage.data.amount, subPage.data.currency)],
                ["Currency", subPage.data.currency], ["Payment Terms", subPage.data.paymentTerm],
                ["Due Date", fmtDate(subPage.data.due)], ["Aging", `${subPage.data.aging} days`],
                ["Approval Status", subPage.data.approvalStatus], ["Status", subPage.data.status],
              ]} />
            </SectionCard>
          </div>
        </div>
      );
      case "ar-detail": return (
        <div style={{ padding: 24, maxWidth: 700 }}>
          <PageHeader title={`AR Document ${subPage.data.id}`} subtitle={`${subPage.data.customer} · Invoice ${subPage.data.invoice}`} onBack={onBack} actions={<><Btn icon={CreditCard} variant="primary">Record Payment</Btn><Btn icon={Mail} variant="ghost">Send Reminder</Btn></>} />
          <div style={{ padding: "0 0 24px" }}>
            <SectionCard title="Receivable Details">
              <InfoGrid cols={2} items={[
                ["Document Number", subPage.data.id, true], ["Customer", subPage.data.customer],
                ["Invoice Number", subPage.data.invoice, true], ["Amount", fmt(subPage.data.amount)],
                ["Currency", subPage.data.currency], ["Due Date", fmtDate(subPage.data.due)],
                ["Aging", `${subPage.data.aging} days`], ["Status", subPage.data.status],
                ["Credit Limit", fmt(subPage.data.creditLimit)], ["Credit Used", fmt(subPage.data.creditUsed)],
              ]} />
            </SectionCard>
          </div>
        </div>
      );
      default: return null;
    }
  };

  const currentPage = PAGES[page] ?? <Dashboard />;
  const subContent = renderSubPage();

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", fontFamily: "system-ui,-apple-system,sans-serif", background: "#f8fafc" }}>
      <FiscalBar period={period} setPeriod={setPeriod} />
      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        <Sidebar page={page} setPage={navigatePage} col={col} setCol={setCol} />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
          <Topbar title={subContent ? "Detail View" : meta.title} sub={meta.sub} bc={meta.bc} />
          <main style={{ flex: 1, overflowY: "auto" }}>
            {subContent || currentPage}
          </main>
        </div>
      </div>
    </div>
  );
}
