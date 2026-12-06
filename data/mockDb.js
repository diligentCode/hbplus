export const demoData = {
  admin: {
    id: "admin_001",
    name: "Administrator",
    email: "admin@hbplus.fit",
    role: "admin",
  },

  users: [
    {
      id: "user_001",
      name: "Rahul Sharma",
      email: "rahul@hbplus.fit",
      role: "user",
      status: "active",
      createdAt: "2026-12-01",
    },
    {
      id: "user_002",
      name: "Priya Singh",
      email: "priya@hbplus.fit",
      role: "user",
      status: "active",
      createdAt: "2026-12-02",
    },
    {
      id: "user_003",
      name: "Aman Verma",
      email: "aman@hbplus.fit",
      role: "user",
      status: "inactive",
      createdAt: "2026-12-03",
    },
    {
      id: "user_004",
      name: "Sneha Patel",
      email: "sneha@hbplus.fit",
      role: "user",
      status: "active",
      createdAt: "2026-12-04",
    },
  ],

  services: [
    {
      id: "service_001",
      title: "1:1 Physical Fitness",
      description: "Personalised workouts guided by expert coaches.",
      category: "Body",
      icon: "barbell-outline",
      status: "active",
    },
    {
      id: "service_002",
      title: "Nutrition Consultation",
      description: "Nutritional guidance tailored to your lifestyle.",
      category: "Gut",
      icon: "nutrition-outline",
      status: "active",
    },
    {
      id: "service_003",
      title: "1:1 Therapy & Coaching",
      description: "Professional support for emotional wellbeing.",
      category: "Mind",
      icon: "heart-outline",
      status: "active",
    },
  ],

  announcements: [
    {
      id: "announcement_001",
      title: "Welcome to HB+",
      message: "Explore our personalised wellness services.",
      createdAt: "2026-12-01",
      status: "published",
    },
    {
      id: "announcement_002",
      title: "Lifestyle Assessment",
      message: "Discover your wellness needs with our lifestyle test.",
      createdAt: "2026-12-04",
      status: "published",
    },
  ],
};
