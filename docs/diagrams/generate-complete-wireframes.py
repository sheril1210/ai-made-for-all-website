#!/usr/bin/env python3
"""
Generate complete detailed wireframe file with all 7 screens (Desktop + Mobile)
Based on UX Design Specification for AI Made for All
Medium fidelity with representative content
"""

import json
import hashlib

# Classic Wireframe Theme Colors
THEME = {
    "background": "#ffffff",
    "container": "#f5f5f5",
    "border": "#9e9e9e",
    "text": "#424242",
    "text_secondary": "#757575",
    "progress_bg": "#e0e0e0",
    "progress_fill": "#9e9e9e"
}

# Screen dimensions
DESKTOP_WIDTH = 1280
DESKTOP_HEIGHT = 800
MOBILE_WIDTH = 375
MOBILE_HEIGHT = 667

# Spacing
SCREEN_SPACING = 900  # Vertical spacing between screens
MOBILE_OFFSET_X = 1400  # X position for mobile screens

element_counter = 1000

def snap_to_grid(value):
    """Snap value to 20px grid"""
    return round(value / 20) * 20

def create_id(prefix, num):
    """Generate unique element ID"""
    global element_counter
    element_counter += 1
    return f"{prefix}-{num}-{element_counter}"

def create_rect(x, y, w, h, elem_id, bg=None, stroke=None, roundness=None, bound_elements=None):
    """Create rectangle element"""
    return {
        "type": "rectangle",
        "version": 1,
        "versionNonce": abs(hash(elem_id)) % 1000000,
        "isDeleted": False,
        "id": elem_id,
        "fillStyle": "solid",
        "strokeWidth": 1,
        "strokeStyle": "solid",
        "roughness": 1,
        "opacity": 100,
        "angle": 0,
        "x": snap_to_grid(x),
        "y": snap_to_grid(y),
        "strokeColor": stroke or THEME["border"],
        "backgroundColor": bg or THEME["container"],
        "width": w,
        "height": h,
        "seed": abs(hash(elem_id)) % 1000000,
        "groupIds": [],
        "roundness": {"type": roundness} if roundness else None,
        "boundElements": bound_elements or [],
        "updated": 1,
        "link": None,
        "locked": False
    }

def create_text_elem(x, y, w, h, elem_id, text, container_id=None, font_size=14, align="left"):
    """Create text element"""
    return {
        "type": "text",
        "version": 1,
        "versionNonce": abs(hash(f"{elem_id}{text}")) % 1000000,
        "isDeleted": False,
        "id": elem_id,
        "fillStyle": "solid",
        "strokeWidth": 1,
        "strokeStyle": "solid",
        "roughness": 1,
        "opacity": 100,
        "angle": 0,
        "x": snap_to_grid(x),
        "y": snap_to_grid(y),
        "strokeColor": THEME["text"],
        "backgroundColor": "transparent",
        "width": w,
        "height": h,
        "seed": abs(hash(elem_id)) % 1000000,
        "groupIds": [],
        "roundness": None,
        "boundElements": None,
        "updated": 1,
        "link": None,
        "locked": False,
        "fontSize": font_size,
        "fontFamily": 1,
        "text": text,
        "textAlign": "center" if container_id else align,
        "verticalAlign": "middle" if container_id else "top",
        "baseline": h - 4,
        "containerId": container_id,
        "originalText": text
    }

def create_button(x, y, w, h, elem_id, label):
    """Create button with label"""
    text_id = f"{elem_id}-text"
    rect = create_rect(x, y, w, h, elem_id, roundness=3, 
                      bound_elements=[{"type": "text", "id": text_id}])
    text = create_text_elem(x + w/2 - len(label)*7, y + h/2 - 10, len(label)*14, 20, 
                           text_id, label, container_id=elem_id, font_size=16)
    return [rect, text]

def create_screen_frame(x, y, w, h, screen_num, device, title):
    """Create screen frame with title"""
    elements = []
    title_id = create_id(f"title-{device}", screen_num)
    elements.append(create_text_elem(x + 20, y + 20, 400, 25, title_id, title, font_size=20))
    
    frame_id = create_id(f"frame-{device}", screen_num)
    elements.append(create_rect(x, y + 60, w, h, frame_id, bg=THEME["background"], 
                                stroke=THEME["border"], roundness=None))
    return elements, frame_id

def create_header(x, y, w, screen_num, device):
    """Create header with logo, nav, avatar"""
    elements = []
    header_id = create_id(f"header-{device}", screen_num)
    elements.append(create_rect(x, y, w, 80, header_id))
    
    # Logo
    logo_id = create_id(f"logo-{device}", screen_num)
    elements.append(create_text_elem(x + 40, y + 30, 150, 20, logo_id, "AI Made for All", font_size=16))
    
    # Nav (desktop only)
    if device == "desktop":
        nav_id = create_id(f"nav-{device}", screen_num)
        elements.append(create_text_elem(x + 200, y + 30, 400, 20, nav_id, 
                                        "Dashboard | Courses | Progress | Certificates", font_size=14))
    
    # Avatar
    avatar_id = create_id(f"avatar-{device}", screen_num)
    avatar_rect = create_rect(x + w - 70, y + 15, 50, 50, avatar_id, roundness=3)
    avatar_text = create_text_elem(x + w - 45, y + 40, 20, 20, f"{avatar_id}-text", "R", 
                                   container_id=avatar_id, font_size=16)
    elements.extend([avatar_rect, avatar_text])
    
    return elements

# Load existing file
import os
script_dir = os.path.dirname(os.path.abspath(__file__))
wireframe_path = os.path.join(script_dir, 'wireframe-20251211-0926.excalidraw')
with open(wireframe_path, 'r', encoding='utf-8') as f:
    existing = json.load(f)

existing_elements = existing.get("elements", [])
all_elements = existing_elements.copy()

# Generate remaining screens
screens = [
    {"name": "Student Dashboard", "num": 1, "y_offset": 0},
    {"name": "Module Content View", "num": 2, "y_offset": 900},
    {"name": "Assessment Interface", "num": 3, "y_offset": 1800},
    {"name": "Teacher Dashboard", "num": 4, "y_offset": 2700},
    {"name": "Parent Dashboard", "num": 5, "y_offset": 3600},
    {"name": "Professional Dashboard", "num": 6, "y_offset": 4500},
    {"name": "Course Preview Screen", "num": 7, "y_offset": 5400}
]

# Screen 1 (Student Dashboard) already exists, start from Screen 2
for screen in screens[1:]:  # Skip screen 1, already done
    screen_num = screen["num"]
    screen_name = screen["name"]
    base_y = screen["y_offset"]
    
    # Desktop version
    desktop_elements, desktop_frame = create_screen_frame(0, base_y, DESKTOP_WIDTH, DESKTOP_HEIGHT, 
                                                         screen_num, "desktop", 
                                                         f"{screen_num}. {screen_name} (Desktop)")
    all_elements.extend(desktop_elements)
    
    # Desktop header
    all_elements.extend(create_header(0, base_y + 60, DESKTOP_WIDTH, screen_num, "desktop"))
    
    # Screen-specific desktop content
    if screen_num == 2:  # Module Content View
        # Video player area
        video_id = create_id("video-desktop", screen_num)
        all_elements.append(create_rect(40, base_y + 180, 800, 400, video_id))
        all_elements.append(create_text_elem(420, base_y + 360, 200, 40, f"{video_id}-label", 
                                           "Video Player", font_size=18))
        # Sidebar with module list
        sidebar_id = create_id("sidebar-desktop", screen_num)
        all_elements.append(create_rect(880, base_y + 180, 360, 400, sidebar_id))
        all_elements.append(create_text_elem(1000, base_y + 200, 200, 20, f"{sidebar_id}-title", 
                                           "Module List", font_size=16))
        # Navigation buttons
        all_elements.extend(create_button(40, base_y + 620, 120, 40, 
                                         create_id("btn-prev-desktop", screen_num), "Previous"))
        all_elements.extend(create_button(200, base_y + 620, 120, 40, 
                                         create_id("btn-next-desktop", screen_num), "Next"))
        # Autosave indicator
        autosave_id = create_id("autosave-desktop", screen_num)
        all_elements.append(create_text_elem(1120, base_y + 620, 120, 20, autosave_id, 
                                           "✓ Saved", font_size=12))
    
    elif screen_num == 3:  # Assessment Interface
        # Question area
        question_id = create_id("question-desktop", screen_num)
        all_elements.append(create_rect(40, base_y + 180, 1200, 200, question_id))
        all_elements.append(create_text_elem(60, base_y + 200, 1100, 40, f"{question_id}-text", 
                                           "Question 1: How does a neural network make predictions?", 
                                           font_size=16))
        # Answer options (MCQ)
        for i, option in enumerate(["A) Through backpropagation", "B) Using activation functions", 
                                    "C) By processing input layers", "D) All of the above"]):
            option_id = create_id(f"option-{i}-desktop", screen_num)
            all_elements.append(create_rect(60, base_y + 260 + i*40, 1100, 30, option_id, 
                                          bg=THEME["background"]))
            all_elements.append(create_text_elem(80, base_y + 265 + i*40, 1080, 20, 
                                               f"{option_id}-text", option, font_size=14))
        # Navigation and submit
        all_elements.extend(create_button(40, base_y + 620, 120, 40, 
                                         create_id("btn-review-desktop", screen_num), "Review"))
        all_elements.extend(create_button(1120, base_y + 620, 120, 40, 
                                         create_id("btn-submit-desktop", screen_num), "Submit"))
        # Autosave indicator
        autosave_id = create_id("autosave-desktop", screen_num)
        all_elements.append(create_text_elem(600, base_y + 620, 120, 20, autosave_id, 
                                           "✓ Answer saved", font_size=12))
    
    elif screen_num == 4:  # Teacher Dashboard
        # Quick actions
        actions = ["Access Lesson Plans", "View Class Progress", "Share Course", "Moderate Q&A"]
        for i, action in enumerate(actions):
            btn_id = create_id(f"action-{i}-desktop", screen_num)
            all_elements.extend(create_button(40 + i*300, base_y + 180, 260, 80, btn_id, action))
        # Class overview card
        overview_id = create_id("overview-desktop", screen_num)
        all_elements.append(create_rect(40, base_y + 300, 1200, 300, overview_id))
        all_elements.append(create_text_elem(60, base_y + 320, 200, 25, f"{overview_id}-title", 
                                           "Class Overview", font_size=18))
        # Student list placeholder
        all_elements.append(create_text_elem(60, base_y + 360, 1100, 200, f"{overview_id}-content", 
                                           "Student List | Progress Charts | Analytics", font_size=14))
    
    elif screen_num == 5:  # Parent Dashboard
        # Child info card
        child_id = create_id("child-desktop", screen_num)
        all_elements.append(create_rect(40, base_y + 180, 600, 200, child_id))
        all_elements.append(create_text_elem(60, base_y + 200, 300, 25, f"{child_id}-name", 
                                           "Maya's Progress", font_size=20))
        # Progress visualization
        progress_id = create_id("progress-desktop", screen_num)
        all_elements.append(create_rect(60, base_y + 240, 500, 20, progress_id, bg=THEME["progress_bg"]))
        all_elements.append(create_rect(60, base_y + 240, 250, 20, f"{progress_id}-fill", 
                                       bg=THEME["progress_fill"]))
        all_elements.append(create_text_elem(60, base_y + 270, 300, 20, f"{progress_id}-text", 
                                           "Progress: 50% (5 of 10 modules)", font_size=14))
        # Activity feed
        activity_id = create_id("activity-desktop", screen_num)
        all_elements.append(create_rect(680, base_y + 180, 560, 200, activity_id))
        all_elements.append(create_text_elem(700, base_y + 200, 200, 25, f"{activity_id}-title", 
                                           "Recent Activity", font_size=18))
        all_elements.append(create_text_elem(700, base_y + 240, 520, 120, f"{activity_id}-content", 
                                           "• Completed Module 5\n• Asked question\n• Earned certificate", 
                                           font_size=12))
        # Support tips
        tips_id = create_id("tips-desktop", screen_num)
        all_elements.append(create_rect(40, base_y + 420, 1200, 120, tips_id))
        all_elements.append(create_text_elem(60, base_y + 440, 1100, 80, f"{tips_id}-text", 
                                           "Tip: Talk to your child about today's lesson on neural networks", 
                                           font_size=14))
    
    elif screen_num == 6:  # Professional Dashboard
        # Course catalog
        catalog_id = create_id("catalog-desktop", screen_num)
        all_elements.append(create_rect(40, base_y + 180, 1200, 200, catalog_id))
        all_elements.append(create_text_elem(60, base_y + 200, 200, 25, f"{catalog_id}-title", 
                                           "Available Courses", font_size=18))
        # Course cards
        for i in range(3):
            course_id = create_id(f"course-{i}-desktop", screen_num)
            all_elements.append(create_rect(60 + i*380, base_y + 240, 360, 120, course_id, 
                                          bg=THEME["background"]))
            all_elements.append(create_text_elem(70 + i*380, base_y + 260, 340, 20, 
                                               f"{course_id}-title", f"Course {i+1}", font_size=16))
        # Enrolled courses
        enrolled_id = create_id("enrolled-desktop", screen_num)
        all_elements.append(create_rect(40, base_y + 420, 1200, 200, enrolled_id))
        all_elements.append(create_text_elem(60, base_y + 440, 200, 25, f"{enrolled_id}-title", 
                                           "My Courses", font_size=18))
    
    elif screen_num == 7:  # Course Preview
        # Course header
        header_id = create_id("preview-header-desktop", screen_num)
        all_elements.append(create_rect(40, base_y + 180, 1200, 150, header_id))
        all_elements.append(create_text_elem(60, base_y + 200, 600, 30, f"{header_id}-title", 
                                           "AI for Business Leaders", font_size=24))
        all_elements.append(create_text_elem(60, base_y + 240, 1100, 60, f"{header_id}-desc", 
                                           "Learn how to leverage AI strategically in your business context...", 
                                           font_size=14))
        # Objectives
        objectives_id = create_id("objectives-desktop", screen_num)
        all_elements.append(create_rect(40, base_y + 360, 600, 200, objectives_id))
        all_elements.append(create_text_elem(60, base_y + 380, 200, 25, f"{objectives_id}-title", 
                                           "Course Objectives", font_size=18))
        all_elements.append(create_text_elem(60, base_y + 420, 520, 120, f"{objectives_id}-list", 
                                           "• Understand AI applications\n• Strategic implementation\n• Case studies", 
                                           font_size=14))
        # Prerequisites
        prereq_id = create_id("prereq-desktop", screen_num)
        all_elements.append(create_rect(680, base_y + 360, 560, 200, prereq_id))
        all_elements.append(create_text_elem(700, base_y + 380, 200, 25, f"{prereq_id}-title", 
                                           "Prerequisites", font_size=18))
        # Enroll button
        all_elements.extend(create_button(500, base_y + 620, 280, 60, 
                                         create_id("btn-enroll-desktop", screen_num), "Enroll in Course"))
    
    # Mobile version
    mobile_elements, mobile_frame = create_screen_frame(MOBILE_OFFSET_X, base_y, MOBILE_WIDTH, MOBILE_HEIGHT,
                                                        screen_num, "mobile",
                                                        f"{screen_num}. {screen_name} (Mobile)")
    all_elements.extend(mobile_elements)
    
    # Mobile header (hamburger menu)
    mobile_header_id = create_id("header-mobile", screen_num)
    all_elements.append(create_rect(MOBILE_OFFSET_X, base_y + 60, MOBILE_WIDTH, 60, mobile_header_id))
    # Hamburger icon
    all_elements.append(create_rect(MOBILE_OFFSET_X + 20, base_y + 75, 30, 30, 
                                   create_id("hamburger-mobile", screen_num)))
    # Logo
    all_elements.append(create_text_elem(MOBILE_OFFSET_X + 70, base_y + 80, 150, 20, 
                                        create_id("logo-mobile", screen_num), "AI Made for All", font_size=14))
    
    # Mobile content (simplified versions)
    if screen_num == 2:  # Module Content Mobile
        all_elements.append(create_rect(MOBILE_OFFSET_X + 20, base_y + 140, MOBILE_WIDTH - 40, 200, 
                                       create_id("content-mobile", screen_num)))
        all_elements.extend(create_button(MOBILE_OFFSET_X + 20, base_y + 360, MOBILE_WIDTH - 40, 50,
                                        create_id("btn-next-mobile", screen_num), "Next"))
    
    elif screen_num == 3:  # Assessment Mobile
        all_elements.append(create_rect(MOBILE_OFFSET_X + 20, base_y + 140, MOBILE_WIDTH - 40, 150,
                                       create_id("question-mobile", screen_num)))
        all_elements.append(create_text_elem(MOBILE_OFFSET_X + 30, base_y + 160, MOBILE_WIDTH - 60, 40,
                                           create_id("question-text-mobile", screen_num),
                                           "Question 1: How does...", font_size=14))
        all_elements.extend(create_button(MOBILE_OFFSET_X + 20, base_y + 550, MOBILE_WIDTH - 40, 50,
                                        create_id("btn-submit-mobile", screen_num), "Submit"))
    
    elif screen_num == 4:  # Teacher Mobile
        for i, action in enumerate(["Lesson Plans", "Class Progress"]):
            all_elements.extend(create_button(MOBILE_OFFSET_X + 20, base_y + 140 + i*100,
                                            MOBILE_WIDTH - 40, 80, create_id(f"action-{i}-mobile", screen_num),
                                            action))
    
    elif screen_num == 5:  # Parent Mobile
        all_elements.append(create_rect(MOBILE_OFFSET_X + 20, base_y + 140, MOBILE_WIDTH - 40, 200,
                                      create_id("child-mobile", screen_num)))
        all_elements.append(create_text_elem(MOBILE_OFFSET_X + 30, base_y + 160, MOBILE_WIDTH - 60, 20,
                                           create_id("child-name-mobile", screen_num), "Maya's Progress",
                                           font_size=18))
        all_elements.append(create_rect(MOBILE_OFFSET_X + 30, base_y + 200, MOBILE_WIDTH - 60, 20,
                                       create_id("progress-mobile", screen_num), bg=THEME["progress_bg"]))
    
    elif screen_num == 6:  # Professional Mobile
        all_elements.append(create_rect(MOBILE_OFFSET_X + 20, base_y + 140, MOBILE_WIDTH - 40, 400,
                                      create_id("catalog-mobile", screen_num)))
        all_elements.append(create_text_elem(MOBILE_OFFSET_X + 30, base_y + 160, MOBILE_WIDTH - 60, 20,
                                           create_id("catalog-title-mobile", screen_num), "Available Courses",
                                           font_size=16))
    
    elif screen_num == 7:  # Course Preview Mobile
        all_elements.append(create_rect(MOBILE_OFFSET_X + 20, base_y + 140, MOBILE_WIDTH - 40, 300,
                                      create_id("preview-mobile", screen_num)))
        all_elements.append(create_text_elem(MOBILE_OFFSET_X + 30, base_y + 160, MOBILE_WIDTH - 60, 30,
                                           create_id("preview-title-mobile", screen_num),
                                           "AI for Business Leaders", font_size=18))
        all_elements.extend(create_button(MOBILE_OFFSET_X + 20, base_y + 550, MOBILE_WIDTH - 40, 50,
                                        create_id("btn-enroll-mobile", screen_num), "Enroll"))

# Create final structure
wireframe_data = {
    "type": "excalidraw",
    "version": 2,
    "source": "https://excalidraw.com",
    "elements": all_elements,
    "appState": {
        "gridSize": 20,
        "viewBackgroundColor": THEME["background"]
    },
    "files": {}
}

# Save
output_path = os.path.join(script_dir, 'wireframe-20251211-0926.excalidraw')
with open(output_path, 'w', encoding='utf-8') as f:
    json.dump(wireframe_data, f, indent=2, ensure_ascii=False)

print(f"Generated complete wireframe with {len(all_elements)} elements")
print(f"Screens: {len(screens)} (Desktop + Mobile = {len(screens)*2} wireframes)")
print("Saved to: wireframe-20251211-0926.excalidraw")

