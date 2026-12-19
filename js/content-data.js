/**
 * TEN RUPEES A RIDE - Local Content Data
 * --------------------------------------
 * This file stores sample/local content used by the portal.
 * To add your own media:
 *   1. Put audio files in /audio and video files in /videos
 *   2. Add an entry to AUDIO_TRACKS or VIDEO_ITEMS below
 *   3. Keep file paths relative (no internet URLs)
 */

let AUDIO_TRACKS = [
  // Add local audio files to the /audio folder.
  // When using server.py (start_server.bat), supported files are auto-detected.
  // Supported: .mp3, .wav, .ogg, .m4a, .aac, .flac
];

let VIDEO_ITEMS = [
  {
    title: "Sample Journey Clip",
    description: "A short sample video stored locally on the server to demonstrate offline playback.",
    src: "videos/sample-journey.mp4",
    duration: "0:08"
  },
  {
    title: "Gehra Hua (Dhurandhar)",
    description: "Local video file added to the videos folder. Plays offline from this device/server.",
    src: "videos/Gehra%20Hua%20_%20Dhurandhar%20_%20Ranveer%20Singh%2C%20Sara%20Arjun%2C%20Shashwat%20Sachdev%2C%20Arijit%20Singh%2C%20Irshad%20Kamil.mp4",
    duration: "Local file"
  }
];

let NEWS_ARTICLES = [
  {
    id: "travel-tips",
    tag: "Travel Tips",
    title: "5 Simple Tips for a Comfortable Train Journey",
    date: "Sample article • Local demo content",
    summary: "Small habits can make a long train ride much easier — from packing smart to keeping your essentials close.",
    body: [
      "Long train journeys can be relaxing when you plan a little ahead. Keep a small bag with your essentials — water, snacks, a charger, and your ticket — so you do not have to open your main luggage again and again.",
      "Choose comfortable clothing and carry a light layer, because coach temperatures can change during the journey. If you are travelling overnight, a small pillow or neck support can make a big difference.",
      "Be mindful of fellow passengers. Keep volume low, use earphones when listening to audio, and keep shared spaces clean. A little courtesy makes the journey better for everyone.",
      "Finally, keep important items like your phone, wallet, and ID secure and within reach. When you arrive at your station, double-check your seat area before getting off."
    ]
  },
  {
    id: "rail-facts",
    tag: "Rail Facts",
    title: "Why Trains Are One of India's Lifelines",
    date: "Sample article • Local demo content",
    summary: "Indian Railways connects people, cities, and communities every day — making it one of the country's most important travel networks.",
    body: [
      "Indian Railways carries millions of passengers every day across long-distance and suburban routes. For many people, trains are the most affordable and practical way to travel between cities and towns.",
      "Train journeys are also a shared experience. Families, students, workers, and tourists all travel together, making the railway network a unique part of everyday life in India.",
      "Because train routes often pass through areas with weak mobile signal, onboard services that work without internet — like this local entertainment portal — can make the journey more enjoyable and useful.",
      "This portal is a small demonstration of how local content can be served to passengers through an onboard Wi-Fi network."
    ]
  },
  {
    id: "safety",
    tag: "Passenger Info",
    title: "Basic Safety Reminders for Passengers",
    date: "Sample article • Local demo content",
    summary: "A few simple safety habits help keep you and your belongings safe while travelling.",
    body: [
      "Always keep your ticket and a valid ID handy during the journey. If you are travelling with family or friends, decide on a meeting point in case someone gets separated at a busy station.",
      "Avoid leaning out of doors or windows, and be careful when boarding or getting off the train. Hold the handrail and watch the gap between the train and the platform.",
      "Keep valuables close to you, especially when sleeping. Use locks for luggage where possible, and do not leave bags unattended.",
      "In case of an emergency, contact railway staff or use the official emergency help options available on the train or at the station. Stay calm and follow instructions from authorities."
    ]
  },
  {
    id: "portal-info",
    tag: "Portal Info",
    title: "About This Ten Rupees a Ride Portal",
    date: "Sample article • Local demo content",
    summary: "This demo portal shows how passengers can access entertainment and information offline through a local train Wi-Fi network.",
    body: [
      "Ten Rupees a Ride is a student ASIP project concept. The idea is simple: give passengers a lightweight entertainment portal that works over onboard Wi-Fi without needing mobile internet.",
      "The portal is served from a local central server. When your device connects to the same Wi-Fi network and opens the portal address, the website loads directly from that local server.",
      "Because the content is stored locally, audio, videos, games, and information pages can still work even when the internet is unavailable. This makes it suitable for train routes with patchy network coverage.",
      "This demo uses sample content and original placeholder media. In a real deployment, licensed content and railway/operator approvals would be required."
    ]
  }
];

const QUIZ_QUESTIONS = [
  {
    question: "What does this Ten Rupees a Ride portal need to work for passengers on the train?",
    options: [
      "A local Wi-Fi network and a local server",
      "A mobile data plan for every passenger",
      "A separate app download from an app store",
      "A user account and password"
    ],
    answer: 0,
    explanation: "The portal is designed to load from a local server over onboard Wi-Fi, without mobile internet or login."
  },
  {
    question: "Which of these is a good habit during a train journey?",
    options: [
      "Leaving bags unattended near the door",
      "Keeping your essentials and valuables within reach",
      "Playing loud audio without earphones",
      "Ignoring station announcements"
    ],
    answer: 1,
    explanation: "Keeping essentials close and secure makes the journey safer and more comfortable."
  },
  {
    question: "Why is offline content useful on trains?",
    options: [
      "Because trains never have electricity",
      "Because mobile signal can be patchy on rail routes",
      "Because browsers do not work on phones",
      "Because videos only work without Wi-Fi"
    ],
    answer: 1,
    explanation: "Mobile networks can drop along rail corridors, so locally stored content is more reliable onboard."
  },
  {
    question: "Which section of this portal lets you play without internet?",
    options: [
      "Games",
      "Live TV streaming",
      "Online shopping",
      "Social media feed"
    ],
    answer: 0,
    explanation: "The Games section runs in the browser using local JavaScript — no internet needed."
  },
  {
    question: "What should you do before getting off at your station?",
    options: [
      "Rush without checking your seat",
      "Leave your charger behind to save time",
      "Check your seat area for belongings",
      "Throw trash under the seat"
    ],
    answer: 2,
    explanation: "A quick check helps you avoid leaving important items behind."
  }
];
