import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.college.createMany({
    data: [
      // Chennai Colleges
      {
        name: "IIT Madras",
        location: "Chennai",
        fees: 50000,
        rating: 4.9,
        overview: "Top engineering institute in India with world-class infrastructure and faculty. Located in the heart of Chennai, IIT Madras is known for groundbreaking research and excellent placement record.",
      },
      {
        name: "Anna University",
        location: "Chennai",
        fees: 35000,
        rating: 4.6,
        overview: "Premier technical university offering diverse engineering and technology programs. Excellent for students looking for affordable quality education.",
      },
      {
        name: "SRM University",
        location: "Chennai",
        fees: 250000,
        rating: 4.3,
        overview: "Private university with diverse courses in engineering, management, and sciences. Campus located in Kattankulathur with modern facilities.",
      },
      {
        name: "VIT University",
        location: "Chennai",
        fees: 280000,
        rating: 4.4,
        overview: "Vellore Institute of Technology's Chennai campus offering quality education with focus on innovation and entrepreneurship.",
      },
      {
        name: "Saveetha University",
        location: "Chennai",
        fees: 200000,
        rating: 4.1,
        overview: "Deemed university with specialization in medical and engineering fields. Strong student support and career guidance.",
      },
      {
        name: "Madras University",
        location: "Chennai",
        fees: 25000,
        rating: 4.0,
        overview: "Oldest university in South India with heritage and tradition. Excellent for arts, science, and commerce students.",
      },
      
      // Coimbatore Colleges
      {
        name: "NIT Coimbatore",
        location: "Coimbatore",
        fees: 42000,
        rating: 4.7,
        overview: "National Institute of Technology with strong academics and industry connections. Located in the industrial hub of Tamil Nadu.",
      },
      {
        name: "PSG College of Technology",
        location: "Coimbatore",
        fees: 220000,
        rating: 4.5,
        overview: "One of India's top private engineering colleges with excellent infrastructure and 100% placement rate.",
      },
      {
        name: "Anna University, Coimbatore",
        location: "Coimbatore",
        fees: 40000,
        rating: 4.3,
        overview: "Autonomous college affiliated with Anna University offering quality engineering education at affordable fees.",
      },
      {
        name: "Kumaraguru College of Technology",
        location: "Coimbatore",
        fees: 180000,
        rating: 4.2,
        overview: "NAAC accredited college with focus on industry-relevant skills and placement opportunities.",
      },
      {
        name: "Sri Ramakrishna Engineering College",
        location: "Coimbatore",
        fees: 160000,
        rating: 4.1,
        overview: "Private engineering college known for quality teaching and good internship opportunities.",
      },
      {
        name: "Sona College of Technology",
        location: "Coimbatore",
        fees: 170000,
        rating: 4.0,
        overview: "Affiliated college with modern labs and experienced faculty. Good for hands-on learning.",
      },

      // Tirunelveli Colleges
      {
        name: "NIT Tirunelveli",
        location: "Tirunelveli",
        fees: 41000,
        rating: 4.6,
        overview: "Premier NIT in South Tamil Nadu with excellent placement records and research facilities.",
      },
      {
        name: "Tirunelveli Engineering College",
        location: "Tirunelveli",
        fees: 80000,
        rating: 3.9,
        overview: "Government engineering college offering quality education with affordable fees and good infrastructure.",
      },
      {
        name: "KMCT Engineering College",
        location: "Tirunelveli",
        fees: 140000,
        rating: 3.8,
        overview: "Private engineering college with focus on technical excellence and personality development.",
      },
      {
        name: "Sri Venkateswara College of Engineering",
        location: "Tirunelveli",
        fees: 130000,
        rating: 3.7,
        overview: "Autonomous college with modern facilities and experienced faculty members.",
      },
      {
        name: "Nagercoil Institute of Technology",
        location: "Tirunelveli",
        fees: 110000,
        rating: 3.6,
        overview: "Engineering college known for practical training and industry connections.",
      },

      // Tenkasi Colleges
      {
        name: "Tenkasi College of Engineering",
        location: "Tenkasi",
        fees: 95000,
        rating: 3.8,
        overview: "Emerging engineering college in scenic Tenkasi district with modern infrastructure and dedicated faculty.",
      },
      {
        name: "Kanya Maha Vidyalaya Engineering",
        location: "Tenkasi",
        fees: 100000,
        rating: 3.7,
        overview: "Engineering college focused on women's education with excellent safety and academic standards.",
      },
      {
        name: "Mepco Engineering College",
        location: "Tenkasi",
        fees: 105000,
        rating: 3.9,
        overview: "Autonomous engineering college with strong focus on practical skills and placement.",
      },
      {
        name: "Sri Surya Engineering College",
        location: "Tenkasi",
        fees: 90000,
        rating: 3.6,
        overview: "Upcoming engineering college with good facilities and supportive learning environment.",
      },
      {
        name: "Tenkasi Engineering Institute",
        location: "Tenkasi",
        fees: 85000,
        rating: 3.5,
        overview: "Affordable engineering college offering quality education in core engineering disciplines.",
      },

      // Additional Premium Colleges
      {
        name: "Loyola College (Autonomous)",
        location: "Chennai",
        fees: 150000,
        rating: 4.4,
        overview: "Prestigious Jesuit college known for academic excellence and value-based education.",
      },
      {
        name: "Presidency College",
        location: "Chennai",
        fees: 30000,
        rating: 4.2,
        overview: "Historic college with strong academic tradition and excellent faculty.",
      },
      {
        name: "Christ University",
        location: "Coimbatore",
        fees: 260000,
        rating: 4.5,
        overview: "Autonomous Christian university with international standards and diverse programs.",
      },
      {
        name: "Bharathiar University",
        location: "Coimbatore",
        fees: 45000,
        rating: 4.0,
        overview: "Central university offering postgraduate and research programs.",
      },

      // Additional Chennai Colleges
      {
        name: "CEG Campus, Anna University",
        location: "Chennai",
        fees: 32000,
        rating: 4.5,
        overview: "College of Engineering and Technology under Anna University with excellent infrastructure and faculty. Strong emphasis on research and development.",
      },
      {
        name: "ACE Engineering College",
        location: "Chennai",
        fees: 210000,
        rating: 4.2,
        overview: "Private engineering college with modern labs and strong industry connections. Located in Vandalur with excellent placement statistics.",
      },
      {
        name: "Velammal Engineering College",
        location: "Chennai",
        fees: 240000,
        rating: 4.3,
        overview: "Leading private engineering college with NAAC accreditation. Known for innovation and entrepreneurship programs.",
      },
      {
        name: "Rajalakshmi Engineering College",
        location: "Chennai",
        fees: 195000,
        rating: 4.1,
        overview: "NAAC accredited college with focus on practical training and industry-ready skills.",
      },
      {
        name: "Mepco Schlenk Engineering College",
        location: "Chennai",
        fees: 185000,
        rating: 4.0,
        overview: "Private engineering college with strong academic standards and good placement record.",
      },

      // Additional Coimbatore Colleges
      {
        name: "Karpagam Academy of Higher Education",
        location: "Coimbatore",
        fees: 230000,
        rating: 4.1,
        overview: "Deemed university offering diverse programs with international collaboration and research opportunities.",
      },
      {
        name: "Kongu Engineering College",
        location: "Coimbatore",
        fees: 175000,
        rating: 4.2,
        overview: "Top private engineering college with 99% placement rate and excellent infrastructure.",
      },
      {
        name: "Amrita School of Engineering",
        location: "Coimbatore",
        fees: 290000,
        rating: 4.6,
        overview: "Deemed university with international standards, research facilities, and global collaborations.",
      },
      {
        name: "Kailasam Engineering College",
        location: "Coimbatore",
        fees: 165000,
        rating: 3.9,
        overview: "Private engineering college focused on quality education and student development.",
      },

      // Additional Tirunelveli Colleges
      {
        name: "Tirunelveli College of Engineering",
        location: "Tirunelveli",
        fees: 85000,
        rating: 4.0,
        overview: "Government engineering college with quality infrastructure and experienced faculty offering affordable education.",
      },
      {
        name: "St. Xavier's College of Engineering",
        location: "Tirunelveli",
        fees: 145000,
        rating: 3.9,
        overview: "Catholic engineering college with focus on value-based education and technical excellence.",
      },
      {
        name: "Tirunelveli Technical University",
        location: "Tirunelveli",
        fees: 60000,
        rating: 3.8,
        overview: "Polytechnic institution offering diploma and degree programs in engineering fields.",
      },

      // Additional Tenkasi Colleges
      {
        name: "Kalasalingam University",
        location: "Tenkasi",
        fees: 215000,
        rating: 4.0,
        overview: "Deemed university offering engineering and management courses with strong campus infrastructure.",
      },
      {
        name: "Sri Manakula Vinayaka Engineering College",
        location: "Tenkasi",
        fees: 120000,
        rating: 3.8,
        overview: "Private engineering college with focus on technical skills and career development.",
      },
      {
        name: "JNN College of Engineering",
        location: "Tenkasi",
        fees: 110000,
        rating: 3.7,
        overview: "Engineering college offering quality education with modern facilities and experienced educators.",
      },
      {
        name: "AVS College of Engineering",
        location: "Tenkasi",
        fees: 105000,
        rating: 3.6,
        overview: "Private engineering college committed to providing quality engineering education at reasonable fees.",
      },
    ],
  });

  console.log("✅ Seed completed with 42 colleges across Chennai, Coimbatore, Tirunelveli, and Tenkasi!");
}

main()
  .catch((e) => {
    console.error(e);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });