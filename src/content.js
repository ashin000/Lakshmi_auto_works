export const services = {
  "battery": {
    "topics": [
      "start",
      "drain"
    ],
    "name": [
      "Battery testing",
      "பேட்டரி சோதனை"
    ],
    "issue": [
      "The battery runs flat overnight or the engine turns over slowly.",
      "இரவில் பேட்டரி சார்ஜ் குறைகிறதா? இன்ஜின் மெதுவாகச் சுழல்கிறதா?"
    ],
    "advice": [
      "Ask for a battery test and a check of the terminals and connections.",
      "பேட்டரியின் நிலை, முனைகள் மற்றும் இணைப்புகளைச் சரிபார்க்கச் சொல்லுங்கள்."
    ]
  },
  "starter": {
    "topics": [
      "start"
    ],
    "name": [
      "Starter & ignition",
      "ஸ்டார்டர் மற்றும் இக்னிஷன்"
    ],
    "issue": [
      "You turn the key and hear a click, but the engine won’t turn.",
      "சாவியைத் திருப்பும்போது சத்தம் மட்டும் வந்து இன்ஜின் இயங்கவில்லையா?"
    ],
    "advice": [
      "Mention whether the click happens on every attempt or only sometimes.",
      "ஒவ்வொரு முறையும் சத்தம் வருகிறதா அல்லது சில நேரங்களில் மட்டுமா என்று சொல்லுங்கள்."
    ]
  },
  "wiring": {
    "topics": [
      "lights",
      "accessories",
      "drain"
    ],
    "name": [
      "Wiring & fuses",
      "வயரிங் மற்றும் ஃபியூஸ்"
    ],
    "issue": [
      "A fuse keeps blowing or an accessory cuts out on bumpy roads.",
      "ஃபியூஸ் அடிக்கடி போகிறதா? மேடு பள்ளங்களில் மின் சாதனங்கள் நின்று விடுகிறதா?"
    ],
    "advice": [
      "Tell us which accessories stop working together and if anything was fitted recently.",
      "ஒன்றாக நின்றுபோகும் சாதனங்கள் மற்றும் சமீபத்தில் பொருத்திய உபகரணங்களைப் பற்றி சொல்லுங்கள்."
    ]
  },
  "lighting": {
    "topics": [
      "lights"
    ],
    "name": [
      "Lights & indicators",
      "லைட் மற்றும் சிக்னல்"
    ],
    "issue": [
      "Headlights flicker, a brake light fails or an indicator stops blinking.",
      "முன்விளக்கு மினுமினுக்கிறதா? பிரேக் லைட் அல்லது இண்டிகேட்டர் இயங்கவில்லையா?"
    ],
    "advice": [
      "Let us know which side is affected and whether it happens with the engine running.",
      "எந்தப் பக்கத்தில் பிரச்சினை, இன்ஜின் ஓடும்போதும் அது ஏற்படுகிறதா என்று சொல்லுங்கள்."
    ]
  },
  "alternator": {
    "topics": [
      "drain",
      "lights",
      "warning"
    ],
    "name": [
      "Alternator & charging",
      "ஆல்டர்னேட்டர் மற்றும் சார்ஜிங்"
    ],
    "issue": [
      "The battery light stays on or the battery loses charge after a drive.",
      "பேட்டரி எச்சரிக்கை விளக்கு அணையவில்லையா? பயணத்திற்குப் பிறகும் சார்ஜ் குறைகிறதா?"
    ],
    "advice": [
      "Ask for an alternator output test and a check of the charging circuit.",
      "ஆல்டர்னேட்டர் வெளியீடு மற்றும் சார்ஜிங் இணைப்புகளைச் சோதிக்கச் சொல்லுங்கள்."
    ]
  },
  "diagnostics": {
    "topics": [
      "warning",
      "accessories",
      "start"
    ],
    "name": [
      "Electrical diagnostics",
      "மின் கோளாறு சோதனை"
    ],
    "issue": [
      "A warning light comes and goes or several electrical systems act up at once.",
      "எச்சரிக்கை விளக்கு அவ்வப்போது எரிகிறதா? பல மின் சாதனங்கள் ஒரே நேரத்தில் செயலிழக்கிறதா?"
    ],
    "advice": [
      "Describe the dashboard symbol and when you first noticed the problem.",
      "டாஷ்போர்டில் தோன்றும் குறியீட்டையும் முதலில் எப்போது கவனித்தீர்கள் என்பதையும் சொல்லுங்கள்."
    ]
  }
};

export const filters = {
  "all": [
    "All services",
    "அனைத்தும்"
  ],
  "start": [
    "Won’t start",
    "ஸ்டார்ட் ஆகவில்லை"
  ],
  "drain": [
    "Battery drains",
    "சார்ஜ் குறைகிறது"
  ],
  "lights": [
    "Light problems",
    "விளக்கு பிரச்சினை"
  ],
  "accessories": [
    "Accessories cut out",
    "சாதனம் இயங்கவில்லை"
  ],
  "warning": [
    "Warning light",
    "எச்சரிக்கை விளக்கு"
  ]
};

export const steps = [
  [
    [
      "Identify the vehicle",
      "வாகன விவரம்"
    ],
    [
      "Note the make, model and year. Mention any recently fitted lights, audio equipment or other accessories.",
      "வாகனத்தின் நிறுவனம், மாடல் மற்றும் ஆண்டைக் குறிப்பிடுங்கள். சமீபத்தில் பொருத்திய விளக்குகள், ஆடியோ அல்லது பிற சாதனங்களைப் பற்றியும் சொல்லுங்கள்."
    ]
  ],
  [
    [
      "Describe the fault",
      "கோளாறு விவரம்"
    ],
    [
      "When did it start? Does it happen every time, only after rain, or after the vehicle has been parked overnight?",
      "எப்போது தொடங்கியது? ஒவ்வொரு முறையும் நடக்கிறதா, மழைக்குப் பிறகா அல்லது இரவு முழுவதும் நிறுத்திய பிறகா?"
    ]
  ],
  [
    [
      "Check availability",
      "நேரம் மற்றும் கட்டணம்"
    ],
    [
      "Contact the workshop about a suitable time, any inspection fee and the cost of parts before approving a repair.",
      "வருவதற்கு ஏற்ற நேரம், சோதனைக் கட்டணம் மற்றும் உதிரிபாகங்களின் விலை பற்றி பழுதுபார்க்கும் முன் கேட்டறியுங்கள்."
    ]
  ]
];
