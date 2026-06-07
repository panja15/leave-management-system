export let leaveBalanceSeed = [
  {
    employeeId: "EMP002",
    balances: [
      { leaveType: "SICK", allocated: 10, used: 2, remaining: 8 },
      { leaveType: "CASUAL", allocated: 5, used: 1, remaining: 4 },
      { leaveType: "PRIVILEGE", allocated: 20, used: 4, remaining: 16 },
    ],
  },

  {
    employeeId: "EMP003",
    balances: [
      { leaveType: "SICK", allocated: 10, used: 1, remaining: 9 },
      { leaveType: "CASUAL", allocated: 5, used: 0, remaining: 5 },
      { leaveType: "PRIVILEGE", allocated: 20, used: 3, remaining: 17 },
    ],
  },

  {
    employeeId: "EMP004",
    balances: [
      { leaveType: "SICK", allocated: 10, used: 3, remaining: 7 },
      { leaveType: "CASUAL", allocated: 5, used: 2, remaining: 3 },
      { leaveType: "PRIVILEGE", allocated: 20, used: 5, remaining: 15 },
    ],
  },
];

const employeeCodes = [
  "EMP005",
  "EMP006",
  "EMP007",
  "EMP008",
  "EMP009",
  "EMP010",
  "EMP011",
  "EMP012",
  "EMP013",
  "EMP014",
  "EMP015",
  "EMP016",
  "EMP017",
  "EMP018",
  "EMP019",
  "EMP020",
];

leaveBalanceSeed = employeeCodes.map((employeeId) => ({
  employeeId,
  balances: [
    {
      leaveType: "SICK",
      allocated: 10,
      used: 0,
      remaining: 10,
    },
    {
      leaveType: "CASUAL",
      allocated: 5,
      used: 0,
      remaining: 5,
    },
    {
      leaveType: "PRIVILEGE",
      allocated: 20,
      used: 0,
      remaining: 20,
    },
  ],
}));
