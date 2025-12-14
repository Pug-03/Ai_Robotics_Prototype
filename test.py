import pandas as pd # นำเข้าไลบรารี Pandas (ใช้ชื่อย่อ pd) สำหรับจัดการข้อมูลที่เป็นตาราง (DataFrame) เช่นไฟล์ CSV
import numpy as np # นำเข้าไลบรารี NumPy (ใช้ชื่อย่อ np) สำหรับการคำนวณทางคณิตศาสตร์เชิงตัวเลข (เช่น หาค่ามัธยฐาน)
from typing import Dict, List, Tuple, Optional, Set # นำเข้าเครื่องมือกำหนดชนิดข้อมูล (Type Hinting) เช่น Dictionary, List, Optional, Set เพื่อความชัดเจนของโค้ด
from fuzzywuzzy import fuzz # นำเข้าโมดูล fuzz จากไลบรารี fuzzywuzzy เพื่อใช้ในการจับคู่ข้อความที่คลุมเครือ (Fuzzy Matching)
from dataclasses import dataclass # นำเข้า dataclass เพื่อสร้างคลาสข้อมูลพนักงานที่กระชับ
import logging # นำเข้าไลบรารี logging สำหรับการบันทึกข้อความสถานะและข้อผิดพลาด
import re # นำเข้าไลบรารี re (Regular Expression) สำหรับการประมวลผลสตริงที่มีรูปแบบซับซ้อน

# Configure logging # (คอมเมนต์) กำหนดค่าการบันทึกข้อความ
logging.basicConfig(level=logging.INFO) # กำหนดค่าเริ่มต้นของระบบบันทึก ให้แสดงข้อความระดับ INFO ขึ้นไป
logger = logging.getLogger(__name__) # สร้างออบเจกต์ logger เพื่อใช้ในการบันทึกข้อความ

@dataclass # (Decorator) ระบุว่าคลาสนี้เป็นคลาสข้อมูล (Dataclass)
class Employee: # กำหนดคลาส Employee
    """Unified employee record combining all data sources""" # (Docstring) บันทึกพนักงานแบบครบวงจรที่รวมข้อมูลจากทุกแหล่ง
    name: str # คุณสมบัติ: ชื่อพนักงาน (ชนิดข้อมูล: สตริง)
    job_title: Optional[str] = None # คุณสมบัติ: ตำแหน่งงาน (เป็นสตริง หรือว่างเปล่าได้, ค่าเริ่มต้นเป็น None)
    experience: Optional[str] = None # คุณสมบัติ: ระดับประสบการณ์ (เป็นสตริง หรือว่างเปล่าได้, ค่าเริ่มต้นเป็น None)
    work_years: Optional[int] = None # คุณสมบัติ: ปีที่ทำงาน (เป็นจำนวนเต็ม หรือว่างเปล่าได้, ค่าเริ่มต้นเป็น None)
    location: Optional[str] = None # คุณสมบัติ: สถานที่ทำงาน (เป็นสตริง หรือว่างเปล่าได้, ค่าเริ่มต้นเป็น None)
    skills: List[str] = None # คุณสมบัติ: รายการทักษะ (เป็น List ของสตริง, ค่าเริ่มต้นเป็น None)
    personality_traits: Dict[str, int] = None # คุณสมบัติ: ลักษณะบุคลิกภาพ (เป็น Dictionary, ค่าเริ่มต้นเป็น None)
    performance_score: float = 0.0 # คุณสมบัติ: คะแนนประสิทธิภาพ (เป็นทศนิยม, ค่าเริ่มต้นเป็น 0.0)
    # Calculated based on experience/work_years # (คอมเมนต์) คะแนนนี้คำนวณจากประสบการณ์/ปีทำงาน
    
    def __post_init__(self): # ฟังก์ชันที่ทำงานหลังจากสร้างออบเจกต์ Employee
        if self.skills is None: # หากทักษะเป็น None
            self.skills = [] # ให้ตั้งค่าเป็นรายการว่างเปล่า (List)
        if self.personality_traits is None: # หากบุคลิกภาพเป็น None
            self.personality_traits = {} # ให้ตั้งค่าเป็น Dictionary ว่างเปล่า

class DataIntegrator: # กำหนดคลาส DataIntegrator
    """Integrates data from three CSV sources with fuzzy matching""" # (Docstring) รวมข้อมูลจาก 3 ไฟล์ CSV ด้วยการจับคู่ชื่อแบบคลุมเครือ (Fuzzy Matching)
    
    def __init__(self, # ฟังก์ชันเริ่มต้นของคลาส:
                 employee_file: str, # รับพารามิเตอร์: เส้นทางไฟล์ข้อมูลพนักงานหลัก
                 skills_file: str, # รับพารามิเตอร์: เส้นทางไฟล์ข้อมูลทักษะ
                 personality_file: str, # รับพารามิเตอร์: เส้นทางไฟล์ข้อมูลบุคลิกภาพ
                 match_threshold: int = 85): # รับพารามิเตอร์: เกณฑ์คะแนนความคล้ายคลึงสำหรับการจับคู่ชื่อ (ค่าเริ่มต้น 85)
        self.employee_file = employee_file # กำหนดค่าไฟล์พนักงานให้กับออบเจกต์
        self.skills_file = skills_file # กำหนดค่าไฟล์ทักษะให้กับออบเจกต์
        self.personality_file = personality_file # กำหนดค่าไฟล์บุคลิกภาพให้กับออบเจกต์
        self.match_threshold = match_threshold # กำหนดค่าเกณฑ์การจับคู่ชื่อให้กับออบเจกต์
        self.employees: Dict[str, Employee] = {} # สร้าง Dictionary ว่างเปล่าเพื่อเก็บข้อมูลพนักงานทั้งหมด (Key คือชื่อพนักงาน)
        
    def load_and_integrate(self) -> Dict[str, Employee]: # ฟังก์ชันไปป์ไลน์หลักของการรวมข้อมูล (Main Integration Pipeline) 
        """Main integration pipeline""" # (Docstring) ไปป์ไลน์หลักของการรวมข้อมูล
        # Load base employee data # (คอมเมนต์) โหลดข้อมูลพนักงานพื้นฐาน
        self._load_employee_data() # เรียกฟังก์ชันโหลดข้อมูลพนักงานพื้นฐาน
        
        # Integrate skills data # (คอมเมนต์) รวมข้อมูลทักษะ
        self._integrate_skills() # เรียกฟังก์ชันรวมข้อมูลทักษะ
        
        # Integrate personality data # (คอมเมนต์) รวมข้อมูลบุคลิกภาพ
        self._integrate_personality() # เรียกฟังก์ชันรวมข้อมูลบุคลิกภาพ
        
        # Calculate performance scores # (คอมเมนต์) คำนวณคะแนนประสิทธิภาพ
        self._calculate_performance_scores() # เรียกฟังก์ชันคำนวณคะแนนประสิทธิภาพ
        
        # Handle missing data # (คอมเมนต์) จัดการข้อมูลที่ขาดหายไป
        self._impute_missing_data() # เรียกฟังก์ชันจัดการข้อมูลที่ขาดหายไป
        
        return self.employees # คืนค่า Dictionary ของพนักงานที่รวมข้อมูลเสร็จแล้ว
    
    def _load_employee_data(self): # ฟังก์ชันโหลดข้อมูลพนักงานพื้นฐาน
        """Load base employee information""" # (Docstring) โหลดข้อมูลพนักงานพื้นฐาน
        df = pd.read_csv(self.employee_file) # อ่านไฟล์ CSV ข้อมูลพนักงานลงใน DataFrame
        
        for _, row in df.iterrows(): # วนลูปผ่านแต่ละแถวใน DataFrame
            emp = Employee( # สร้างออบเจกต์ Employee พร้อมข้อมูลพื้นฐาน
                name=row['Name'].strip(), # ชื่อพนักงาน
                job_title=row.get('Job Title'), # ตำแหน่ง
                experience=row.get('Experience'), # ประสบการณ์
                work_years=row.get('Work year'), # ปีทำงาน
                location=row.get('Location') # สถานที่ตั้ง
            )
            self.employees[emp.name] = emp # เก็บออบเจกต์ Employee ไว้ใน Dictionary หลัก
        
        logger.info(f"Loaded {len(self.employees)} employees from base file") # บันทึกจำนวนพนักงานที่โหลดได้
    
    def _parse_skills(self, skill_string: str) -> Set[str]: # ฟังก์ชันสำหรับแยกวิเคราะห์ทักษะจากสตริงเดียว
        """Parse skills from string with various delimiters""" # (Docstring) แยกวิเคราะห์ทักษะจากสตริงด้วยตัวคั่นหลายชนิด
        if pd.isna(skill_string) or not skill_string: # ตรวจสอบว่าสตริงทักษะเป็นค่าว่างหรือไม่มีข้อมูลหรือไม่
            return set() # ถ้าใช่ ให้คืนค่าเป็น Set ว่างเปล่า
        
        # Convert to string if not already # (คอมเมนต์) แปลงเป็นสตริงหากยังไม่ได้แปลง
        skill_string = str(skill_string).strip() # แปลงเป็นสตริงและลบช่องว่างด้านหน้า/หลัง
        
        # Handle multiple delimiters: semicolon, pipe, comma # (คอมเมนต์) จัดการตัวคั่นหลายชนิด: semicolon, pipe, comma
        # Replace pipes and semicolons with commas # (คอมเมนต์) แทนที่ตัวคั่น | และ ; ด้วย ,
        skill_string = skill_string.replace('|', ',').replace(';', ',') # ดำเนินการแทนที่ตัวคั่น
        
        # Also handle some special cases like "and" separators # (คอมเมนต์) จัดการตัวคั่นพิเศษ " and "
        skill_string = skill_string.replace(' and ', ',') # ดำเนินการแทนที่ตัวคั่น " and "
        
        # Split and clean # (คอมเมนต์) แบ่งและทำความสะอาด
        skills = set() # สร้าง Set ว่างเปล่าสำหรับเก็บทักษะ (ป้องกันซ้ำ)
        for skill in skill_string.split(','): # วนลูปผ่านสตริงที่ถูกแบ่งด้วย ,
            skill = skill.strip() # ลบช่องว่างของทักษะแต่ละรายการ
            # Remove quotes if present # (คอมเมนต์) ลบเครื่องหมายคำพูดหากมี
            skill = skill.strip('"').strip("'") # ดำเนินการลบเครื่องหมายคำพูด
            
            # Only add non-empty skills with reasonable length # (คอมเมนต์) เพิ่มเฉพาะทักษะที่ไม่ว่างเปล่าและมีความยาวเหมาะสม
            if skill and len(skill) > 1 and len(skill) < 100: # ตรวจสอบความยาว
                skills.add(skill) # เพิ่มทักษะลงใน Set
        
        return skills # คืนค่า Set ของทักษะที่แยกวิเคราะห์แล้ว
    
    def _integrate_skills(self): # ฟังก์ชันรวมข้อมูลทักษะ
        """Integrate skills data using fuzzy matching with improved parsing""" # (Docstring) รวมข้อมูลทักษะด้วย fuzzy matching และการแยกวิเคราะห์ที่ปรับปรุงแล้ว
        df = pd.read_csv(self.skills_file) # อ่านไฟล์ CSV ข้อมูลทักษะ
        skill_map = {}  # Track all skills per person # สร้าง Dictionary เพื่อรวบรวมทักษะทั้งหมดต่อพนักงานแต่ละคน
        unmatched_skills = [] # List สำหรับเก็บรายการทักษะที่ไม่สามารถจับคู่ชื่อได้
        
        # First pass: collect all skills for each person # (คอมเมนต์) รอบแรก: รวบรวมทักษะทั้งหมดสำหรับแต่ละคน
        for _, row in df.iterrows(): # วนลูปผ่านแต่ละแถวในไฟล์ทักษะ
            if pd.isna(row['Name']): # ตรวจสอบว่าชื่อเป็นค่าว่างหรือไม่
                continue # ข้ามแถวที่ไม่มีชื่อ
                
            name = str(row['Name']).strip() # ดึงชื่อและลบช่องว่าง
            skill_str = row.get('Skill', '') # ดึงสตริงทักษะ
            
            # Parse skills with multiple possible delimiters # (คอมเมนต์) แยกวิเคราะห์ทักษะด้วยตัวคั่นหลายชนิด
            skills = self._parse_skills(skill_str) # เรียกใช้ฟังก์ชันแยกวิเคราะห์ทักษะ
            
            if name not in skill_map: # ถ้าชื่อยังไม่อยู่ในแผนที่ทักษะ
                skill_map[name] = set() # สร้าง Set ว่างเปล่าสำหรับชื่อนั้น
            skill_map[name].update(skills) # เพิ่มทักษะลงใน Set
        
        # Second pass: match to employees # (คอมเมนต์) รอบที่สอง: จับคู่กับพนักงาน
        for name, skills in skill_map.items(): # วนลูปผ่านชื่อและทักษะที่รวบรวมได้
            # Try exact match first # (คอมเมนต์) ลองจับคู่แบบตรงตัวก่อน
            if name in self.employees: # ถ้าชื่อตรงกัน
                # Combine with existing skills (avoid duplicates) # (คอมเมนต์) รวมกับทักษะเดิม (หลีกเลี่ยงการซ้ำซ้อน)
                existing_skills = set(self.employees[name].skills) # ดึงทักษะเดิมมาในรูป Set
                existing_skills.update(skills) # เพิ่มทักษะใหม่
                self.employees[name].skills = list(existing_skills) # อัปเดตทักษะของพนักงาน
            else: # ถ้าจับคู่ตรงตัวไม่ได้
                # Fuzzy match # (คอมเมนต์) Fuzzy match
                best_match = self._find_best_match(name, list(self.employees.keys())) # ค้นหาชื่อที่คล้ายที่สุด
                if best_match: # ถ้าพบการจับคู่
                    existing_skills = set(self.employees[best_match].skills) # ดึงทักษะเดิมของพนักงานที่ถูกจับคู่
                    existing_skills.update(skills) # เพิ่มทักษะใหม่
                    self.employees[best_match].skills = list(existing_skills) # อัปเดตทักษะของพนักงาน
                    logger.debug(f"Fuzzy matched '{name}' to '{best_match}'") # บันทึกการจับคู่
                else: # ถ้าไม่พบการจับคู่
                    unmatched_skills.append((name, skills)) # เก็บเป็นรายการที่ไม่ตรงกัน
        
        if unmatched_skills: # ถ้ามีรายการทักษะที่ไม่ถูกจับคู่
            logger.warning(f"Unmatched skills entries: {len(unmatched_skills)}") # บันทึกคำเตือน
            
        # Log skill statistics # (คอมเมนต์) บันทึกสถิติทักษะ
        skill_counts = [len(emp.skills) for emp in self.employees.values() if emp.skills] # นับจำนวนทักษะต่อพนักงาน
        if skill_counts: # ถ้ามีข้อมูลทักษะ
            logger.info(f"Skills per employee - Min: {min(skill_counts)}, Max: {max(skill_counts)}, " # บันทึกสถิติ
                       f"Avg: {np.mean(skill_counts):.1f}")
    
    def _integrate_personality(self): # ฟังก์ชันรวมข้อมูลบุคลิกภาพ
        """Integrate personality trait data""" # (Docstring) รวมข้อมูลลักษณะบุคลิกภาพ
        df = pd.read_csv(self.personality_file) # อ่านไฟล์ CSV ข้อมูลบุคลิกภาพ
        trait_columns = [col for col in df.columns if col != 'Name'] # ดึงชื่อคอลัมน์ของลักษณะบุคลิกภาพ
        
        # Clean trait column names (remove extra spaces) # (คอมเมนต์) ทำความสะอาดชื่อคอลัมน์ (ลบช่องว่าง)
        trait_columns = [col.strip() for col in trait_columns] # ดำเนินการทำความสะอาด
        
        for _, row in df.iterrows(): # วนลูปผ่านแต่ละแถว
            person_name = row['Name'].strip() # ดึงชื่อพนักงาน
            
            # Extract traits # (คอมเมนต์) ดึงลักษณะบุคลิกภาพ
            traits = {} # Dictionary สำหรับเก็บลักษณะบุคลิกภาพ
            for col in trait_columns: # วนลูปผ่านคอลัมน์ลักษณะบุคลิกภาพ
                # Handle both with and without spaces in column names # (คอมเมนต์) จัดการกับชื่อคอลัมน์ที่มีและไม่มีช่องว่าง
                value = row.get(col) or row.get(col.strip()) # ดึงค่า
                if pd.notna(value): # ถ้ามีค่า
                    try: # ลองแปลงค่าเป็นจำนวนเต็ม
                        traits[col.strip()] = int(value) # เก็บค่าลักษณะบุคลิกภาพ
                    except ValueError: # หากแปลงไม่ได้ (ค่าไม่ถูกต้อง)
                        logger.warning(f"Invalid trait value for {person_name}, {col}: {value}") # บันทึกคำเตือน
            
            # Match to employee # (คอมเมนต์) จับคู่กับพนักงาน
            if person_name in self.employees: # ถ้าชื่อตรง
                self.employees[person_name].personality_traits = traits # กำหนดลักษณะบุคลิกภาพ
            else: # ถ้าชื่อไม่ตรง
                best_match = self._find_best_match(person_name, list(self.employees.keys())) # ใช้ Fuzzy Match ค้นหาชื่อที่คล้าย
                if best_match: # ถ้าพบการจับคู่
                    self.employees[best_match].personality_traits = traits # กำหนดลักษณะบุคลิกภาพให้พนักงานที่ถูกจับคู่
                    logger.debug(f"Fuzzy matched personality '{person_name}' to '{best_match}'") # บันทึกการจับคู่
    
    def _find_best_match(self, name: str, candidates: List[str]) -> Optional[str]: # ฟังก์ชันค้นหาการจับคู่ชื่อที่คลุมเครือที่ดีที่สุด 
        """Find best fuzzy match for a name""" # (Docstring) ค้นหาการจับคู่ Fuzzy ที่ดีที่สุดสำหรับชื่อ
        best_score = 0 # คะแนนที่ดีที่สุดเริ่มต้นเป็น 0
        best_match = None # ชื่อที่ถูกจับคู่ได้ดีที่สุดเริ่มต้นเป็น None
        
        for candidate in candidates: # วนลูปผ่านชื่อพนักงานที่เป็นตัวเลือก
            # Try different fuzzy matching strategies # (คอมเมนต์) ลองกลยุทธ์ Fuzzy Matching ที่แตกต่างกัน
            score = max( # คำนวณคะแนนความคล้ายคลึงสูงสุดจาก 3 วิธี:
                fuzz.ratio(name.lower(), candidate.lower()), # อัตราส่วนความคล้ายคลึง
                fuzz.partial_ratio(name.lower(), candidate.lower()), # อัตราส่วนบางส่วน
                fuzz.token_sort_ratio(name.lower(), candidate.lower()) # อัตราส่วนโทเค็นที่เรียงแล้ว
            )
            
            if score > best_score and score >= self.match_threshold: # หากคะแนนสูงกว่าที่ดีที่สุดและสูงกว่าเกณฑ์ที่กำหนด
                best_score = score # อัปเดตคะแนนที่ดีที่สุด
                best_match = candidate # อัปเดตชื่อที่ถูกจับคู่ได้ดีที่สุด
        
        return best_match # คืนค่าชื่อที่ถูกจับคู่ได้ดีที่สุด
    
    def _calculate_performance_scores(self): # ฟังก์ชันคำนวณคะแนนประสิทธิภาพ 
        """Calculate performance scores with better distribution""" # (Docstring) คำนวณคะแนนประสิทธิภาพด้วยการกระจายตัวที่ดีขึ้น
        scores = [] # List สำหรับเก็บคะแนนประสิทธิภาพทั้งหมด
        
        for emp in self.employees.values(): # วนลูปผ่านพนักงานทุกคน
            score = 50.0  # Base score # กำหนดคะแนนพื้นฐาน 50.0
            
            # Work years contribution (0-25 points) # (คอมเมนต์) ส่วนของปีทำงาน (0-25 คะแนน)
            if emp.work_years: # ถ้ามีข้อมูลปีทำงาน
                # More nuanced scoring based on experience bands # (คอมเมนต์) การให้คะแนนที่ละเอียดอ่อนขึ้นตามช่วงประสบการณ์
                if emp.work_years <= 2: # 0-2 ปี
                    score += emp.work_years * 3
                elif emp.work_years <= 5: # 3-5 ปี
                    score += 6 + (emp.work_years - 2) * 2.5
                elif emp.work_years <= 10: # 6-10 ปี
                    score += 13.5 + (emp.work_years - 5) * 2
                else: # 10 ปีขึ้นไป
                    score += min(23.5 + (emp.work_years - 10) * 0.5, 25) # มีเพดานสูงสุด 25 คะแนน
            
            # Experience level contribution (0-20 points) # (คอมเมนต์) ส่วนของระดับประสบการณ์ (0-20 คะแนน)
            if emp.experience: # ถ้ามีข้อมูลระดับประสบการณ์
                if isinstance(emp.experience, str): # ถ้าเป็นสตริง
                    exp_lower = emp.experience.lower() # แปลงเป็นตัวพิมพ์เล็ก
                    if any(term in exp_lower for term in ['senior', 'lead', 'manager', 'director', 'head']): # ถ้าเป็นระดับสูง
                        score += 20
                    elif any(term in exp_lower for term in ['mid', 'intermediate', 'specialist']): # ถ้าเป็นระดับกลาง
                        score += 15
                    elif any(term in exp_lower for term in ['junior', 'entry', 'associate', 'trainee']): # ถ้าเป็นระดับเริ่มต้น
                        score += 8
                    else:
                        score += 12  # Default for unclear levels # ค่าเริ่มต้นสำหรับระดับที่ไม่ชัดเจน
                else:
                    score += 12 # ถ้าข้อมูลไม่ใช่สตริง ให้ค่าเริ่มต้น
            
            # Skills contribution (0-15 points) # (คอมเมนต์) ส่วนของทักษะ (0-15 คะแนน)
            if emp.skills: # ถ้ามีทักษะ
                # Logarithmic scale to avoid overweighting people with many skills # (คอมเมนต์) ใช้ Log Scale เพื่อไม่ให้คนที่มีทักษะมากเกินไปมีน้ำหนักมากเกินไป
                skill_score = min(5 * np.log(len(emp.skills) + 1), 15) # สูตร Log Scale มีเพดาน 15 คะแนน
                score += skill_score # เพิ่มคะแนนทักษะ
            
            # Personality data completeness (0-10 points) # (คอมเมนต์) ส่วนของความครบถ้วนของข้อมูลบุคลิกภาพ (0-10 คะแนน)
            if emp.personality_traits: # ถ้ามีข้อมูลบุคลิกภาพ
                completeness = len(emp.personality_traits) / 16.0  # Assuming 16 total traits # คำนวณความครบถ้วน (สมมติ 16 คุณลักษณะ)
                score += completeness * 10 # เพิ่มคะแนนตามสัดส่วนความครบถ้วน
            
            emp.performance_score = round(score, 1) # ปัดเศษคะแนนประสิทธิภาพให้เป็นทศนิยม 1 ตำแหน่ง
            scores.append(emp.performance_score) # เก็บคะแนนลงใน List
        
        # Log distribution # (คอมเมนต์) บันทึกการกระจายตัวของคะแนน
        if scores: # ถ้ามีคะแนน
            logger.info(f"Performance scores - Min: {min(scores):.1f}, Max: {max(scores):.1f}, " # บันทึกสถิติ (Min, Max, Mean, Std)
                       f"Mean: {np.mean(scores):.1f}, Std: {np.std(scores):.1f}")
            
            # Check for too many identical scores # (คอมเมนต์) ตรวจสอบคะแนนที่ซ้ำกันมากเกินไป
            score_counts = pd.Series(scores).value_counts() # นับความถี่ของคะแนนแต่ละค่า
            top_score_count = score_counts.iloc[0] # จำนวนครั้งสูงสุดของคะแนนที่ซ้ำกัน
            if top_score_count > len(scores) * 0.2:  # If >20% have same score # ถ้าเกิน 20% ของพนักงานมีคะแนนเดียวกัน
                logger.warning(f"Warning: {top_score_count} employees ({top_score_count/len(scores)*100:.1f}%) " # บันทึกคำเตือน
                             f"have score {score_counts.index[0]}")
    
    def _impute_missing_data(self): # ฟังก์ชันจัดการข้อมูลที่ขาดหายไป
        """Handle missing data with intelligent defaults""" # (Docstring) จัดการข้อมูลที่ขาดหายไปด้วยค่าเริ่มต้นที่เหมาะสม
        # Calculate median personality traits for imputation # (คอมเมนต์) คำนวณค่ามัธยฐานของลักษณะบุคลิกภาพเพื่อใช้ในการเติมเต็มข้อมูล
        all_traits = {} # Dictionary สำหรับเก็บค่าคุณลักษณะทั้งหมด
        trait_counts = {} # Dictionary สำหรับนับจำนวนคุณลักษณะ
        
        for emp in self.employees.values(): # วนลูปผ่านพนักงานทุกคน
            for trait, value in emp.personality_traits.items(): # วนลูปผ่านลักษณะบุคลิกภาพ
                if trait not in all_traits: # ถ้ายังไม่เคยเก็บคุณลักษณะนี้
                    all_traits[trait] = [] # สร้าง List ใหม่
                all_traits[trait].append(value) # เพิ่มค่าคุณลักษณะ
        
        median_traits = {trait: int(np.median(values)) # คำนวณค่ามัธยฐานของแต่ละคุณลักษณะและแปลงเป็นจำนวนเต็ม
                         for trait, values in all_traits.items()}
        
        # Impute missing data # (คอมเมนต์) ดำเนินการเติมเต็มข้อมูล
        employees_with_imputed_traits = 0 # ตัวนับพนักงานที่ถูกเติมเต็มข้อมูล
        for emp in self.employees.values(): # วนลูปผ่านพนักงานทุกคน
            # Impute missing personality traits # (คอมเมนต์) เติมเต็มลักษณะบุคลิกภาพที่ขาดหายไป
            if not emp.personality_traits and median_traits: # ถ้าไม่มีข้อมูลบุคลิกภาพเลย
                emp.personality_traits = median_traits.copy() # เติมด้วยค่ามัธยฐานทั้งหมด
                employees_with_imputed_traits += 1 # เพิ่มตัวนับ
            
            # Ensure all employees have all trait dimensions # (คอมเมนต์) รับประกันว่าพนักงานทุกคนมีคุณลักษณะบุคลิกภาพครบทุกมิติ
            for trait in median_traits: # วนลูปผ่านทุกคุณลักษณะ
                if trait not in emp.personality_traits: # ถ้าคุณลักษณะนี้หายไป
                    emp.personality_traits[trait] = median_traits[trait] # เติมด้วยค่ามัธยฐาน
        
        if employees_with_imputed_traits > 0: # ถ้ามีพนักงานที่ถูกเติมเต็มข้อมูล
            logger.info(f"Imputed personality traits for {employees_with_imputed_traits} employees") # บันทึกจำนวนพนักงาน
    
    def get_top_performers(self, percentage: float = 0.3) -> List[Employee]: # ฟังก์ชันดึงรายชื่อพนักงานที่มีประสิทธิภาพสูงสุด X%
        """Get top X% of performers""" # (Docstring) ดึงพนักงานที่มีประสิทธิภาพสูงสุด X%
        sorted_employees = sorted( # เรียงลำดับพนักงาน
            self.employees.values(), # จากออบเจกต์พนักงานทั้งหมด
            key=lambda e: e.performance_score, # เรียงตามคะแนนประสิทธิภาพ
            reverse=True # จากมากไปน้อย
        )
        
        cutoff = int(len(sorted_employees) * percentage) # คำนวณจุดตัด (จำนวนคน)
        return sorted_employees[:cutoff] # คืนค่า List ของพนักงานที่มีคะแนนสูงสุด
    
    def export_integrated_data(self, output_file: str = './../output/integrated_employees.csv'): # ฟังก์ชันส่งออกข้อมูลที่รวมแล้วไปยังไฟล์ CSV
        """Export integrated data for verification""" # (Docstring) ส่งออกข้อมูลที่รวมแล้วเพื่อการตรวจสอบ
        data = [] # List สำหรับเก็บข้อมูลที่พร้อมส่งออก
        
        for emp in self.employees.values(): # วนลูปผ่านพนักงานทุกคน
            row = { # สร้าง Dictionary สำหรับแถวข้อมูล
                'Name': emp.name, # ชื่อ
                'Job Title': emp.job_title, # ตำแหน่ง
                'Experience': emp.experience, # ประสบการณ์
                'Work Years': emp.work_years, # ปีทำงาน
                'Location': emp.location, # สถานที่ตั้ง
                'Performance Score': emp.performance_score, # คะแนนประสิทธิภาพ
                'Skills': '|'.join(sorted(emp.skills)),  # Sort for consistency # รวมทักษะเป็นสตริงเดียวโดยคั่นด้วย | (จัดเรียงเพื่อความสม่ำเสมอ)
                'Skill Count': len(emp.skills) # จำนวนทักษะ
            }
            
            # Add personality traits # (คอมเมนต์) เพิ่มลักษณะบุคลิกภาพ
            for trait, value in emp.personality_traits.items(): # วนลูปผ่านลักษณะบุคลิกภาพ
                row[trait] = value # เพิ่มคุณลักษณะลงในแถวข้อมูล
            
            data.append(row) # เพิ่มแถวข้อมูลลงใน List
        
        df = pd.DataFrame(data) # สร้าง DataFrame จาก List ข้อมูล
        df = df.sort_values('Performance Score', ascending=False) # จัดเรียงตามคะแนนประสิทธิภาพจากมากไปน้อย
        df.to_csv(output_file, index=False) # บันทึกเป็นไฟล์ CSV (ไม่บันทึก index ของ DataFrame)
        logger.info(f"Exported integrated data to {output_file}") # บันทึกสถานะการส่งออก
        
        # Print detailed summary statistics # (คอมเมนต์) แสดงสรุปสถิติโดยละเอียด
        print("\n=== Data Integration Summary ===") # พิมพ์หัวข้อสรุป
        print(f"Total employees: {len(self.employees)}") # จำนวนพนักงานทั้งหมด
        print(f"Employees with skills: {sum(1 for e in self.employees.values() if e.skills)}") # พนักงานที่มีทักษะ
        print(f"Employees with personality data: {sum(1 for e in self.employees.values() if e.personality_traits)}") # พนักงานที่มีข้อมูลบุคลิกภาพ
        
        if self.get_top_performers(): # ถ้ามีพนักงานที่มีประสิทธิภาพสูงสุด
            top_performers = self.get_top_performers() # ดึงรายชื่อพนักงาน Top 30%
            print(f"\nTop 30% performers: {len(top_performers)} employees") # จำนวนพนักงานใน Top 30%
            print(f"Top 30% threshold score: {top_performers[-1].performance_score}") # คะแนนเกณฑ์ของ Top 30%
            
            # Show performance score distribution for top performers # (คอมเมนต์) แสดงการกระจายตัวของคะแนนสำหรับ Top Performers
            top_scores = [e.performance_score for e in top_performers] # ดึงคะแนนของ Top Performers
            print(f"Top 30% score range: {min(top_scores):.1f} - {max(top_scores):.1f}") # ช่วงคะแนน
            
        # Skill count distribution # (คอมเมนต์) การกระจายตัวของจำนวนทักษะ
        skill_counts = [len(e.skills) for e in self.employees.values()] # นับจำนวนทักษะต่อพนักงาน
        if skill_counts: # ถ้ามีข้อมูลจำนวนทักษะ
            print(f"\nSkills per employee:") # พิมพ์หัวข้อ
            print(f"  Min: {min(skill_counts)}, Max: {max(skill_counts)}, Avg: {np.mean(skill_counts):.1f}") # สถิติทักษะ
            
            # Check for outliers # (คอมเมนต์) ตรวจสอบ Outliers
            outliers = [e.name for e in self.employees.values() if len(e.skills) > 50] # ค้นหาพนักงานที่มีทักษะ > 50
            if outliers: # ถ้าพบ Outliers
                print(f"  Warning: {len(outliers)} employees have >50 skills: {outliers[:3]}...") # บันทึกคำเตือน
    
    def validate_data_quality(self): # ฟังก์ชันตรวจสอบคุณภาพของข้อมูลที่รวมเข้าด้วยกันแล้ว
        """Validate the quality of integrated data""" # (Docstring) ตรวจสอบคุณภาพของข้อมูลที่รวมแล้ว
        issues = [] # List สำหรับเก็บรายการปัญหาคุณภาพข้อมูลที่พบ
        
        # Check for employees with too many skills (likely parsing error) # (คอมเมนต์) ตรวจสอบพนักงานที่มีทักษะมากเกินไป (อาจเกิดจากการแยกวิเคราะห์ผิดพลาด)
        skill_outliers = [(e.name, len(e.skills)) for e in self.employees.values() # ค้นหาพนักงานที่มีทักษะ > 50
                         if len(e.skills) > 50]
        if skill_outliers: # ถ้าพบปัญหา
            issues.append(f"Skill parsing: {len(skill_outliers)} employees have >50 skills") # เพิ่มปัญหาลงในรายการ
        
        # Check for too many identical performance scores # (คอมเมนต์) ตรวจสอบคะแนนประสิทธิภาพที่ซ้ำกันมากเกินไป
        scores = [e.performance_score for e in self.employees.values()] # ดึงคะแนนทั้งหมด
        score_counts = pd.Series(scores).value_counts() # นับความถี่ของคะแนน
        if score_counts.iloc[0] > len(scores) * 0.15: # ถ้าความถี่สูงสุดเกิน 15%
            issues.append(f"Performance scores: {score_counts.iloc[0]} employees have score {score_counts.index[0]}") # เพิ่มปัญหาลงในรายการ
        
        # Check for missing critical data # (คอมเมนต์) ตรวจสอบข้อมูลสำคัญที่ขาดหายไป
        missing_skills = sum(1 for e in self.employees.values() if not e.skills) # นับพนักงานที่ไม่มีทักษะ
        missing_personality = sum(1 for e in self.employees.values() if not e.personality_traits) # นับพนักงานที่ไม่มีข้อมูลบุคลิกภาพ
        
        if missing_skills > len(self.employees) * 0.3: # ถ้าทักษะขาดหายเกิน 30%
            issues.append(f"Skills: {missing_skills} employees ({missing_skills/len(self.employees)*100:.1f}%) missing") # เพิ่มปัญหาลงในรายการ
        
        if missing_personality > len(self.employees) * 0.5: # ถ้าบุคลิกภาพขาดหายเกิน 50%
            issues.append(f"Personality: {missing_personality} employees ({missing_personality/len(self.employees)*100:.1f}%) missing") # เพิ่มปัญหาลงในรายการ
        
        if issues: # ถ้าพบปัญหา
            print("\n⚠️  Data Quality Issues:") # พิมพ์หัวข้อปัญหา
            for issue in issues: # วนลูปแสดงปัญหา
                print(f"  - {issue}") # พิมพ์ปัญหา
        else:
            print("\n✅ Data quality check passed!") # พิมพ์ข้อความว่าตรวจสอบผ่าน
        
        return len(issues) == 0 # คืนค่าเป็นจริง (True) หากไม่มีปัญหา


# Example usage # (คอมเมนต์) ตัวอย่างการใช้งาน
if __name__ == "__main__": # ส่วนนี้จะทำงานเมื่อรันไฟล์นี้โดยตรง
    # Initialize integrator # (คอมเมนต์) เริ่มต้นตัวรวมข้อมูล
    integrator = DataIntegrator( # สร้างออบเจกต์ DataIntegrator
        employee_file='./../data/DataSourceBanpu_EmployeeData.csv', # กำหนดไฟล์พนักงาน
        skills_file='./../data/DataSourceBanpu_Skill.csv', # กำหนดไฟล์ทักษะ
        personality_file='./../data/DataSourceBanpu_PersonalityTest.csv' # กำหนดไฟล์บุคลิกภาพ
    )
    
    # Run integration # (คอมเมนต์) รันการรวมข้อมูล
    employees = integrator.load_and_integrate() # รันไปป์ไลน์หลัก
    
    # Validate data quality # (คอมเมนต์) ตรวจสอบคุณภาพข้อมูล
    integrator.validate_data_quality() # เรียกฟังก์ชันตรวจสอบ
    
    # Get top performers # (คอมเมนต์) ดึงพนักงานที่มีประสิทธิภาพสูงสุด
    top_performers = integrator.get_top_performers(0.3) # ดึงพนักงาน 30% แรก
    print(f"\nTop 30% performers ({len(top_performers)} employees):") # พิมพ์จำนวนพนักงานใน Top 30%
    for i, emp in enumerate(top_performers[:10]):  # Show first 10 # วนลูปแสดง 10 อันดับแรก
        print(f"  {i+1}. {emp.name}: Score={emp.performance_score}, Skills={len(emp.skills)}, " # พิมพ์ลำดับ, ชื่อ, คะแนน, จำนวนทักษะ, ตำแหน่ง
              f"Job={emp.job_title}")
    
    # Export for verification # (คอมเมนต์) ส่งออกเพื่อตรวจสอบ
    integrator.export_integrated_data() # ส่งออกข้อมูลที่รวมแล้วไปยังไฟล์ CSV