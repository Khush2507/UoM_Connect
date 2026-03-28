import { Injectable } from '@angular/core';
import * as XLSX from 'xlsx';

// Types for timetable import
export interface TimetableEntry {
  day: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';
  startTime: string; // HH:mm format
  endTime: string;   // HH:mm format
  title: string;
  location?: string;
  notes?: string;
}

export interface TimetableImportResult {
  semesterStart: string; // ISO date format: '2026-01-01'
  semesterEnd: string;   // ISO date format: '2026-06-30'
  entries: TimetableEntry[];
}

@Injectable({
  providedIn: 'root'
})
export class TimetableImportService {
  
  constructor() {}

  /**
   * Parse timetable file (Excel only)
   * @param file The file to parse (xlsx or xls)
   * @param semesterStart Optional semester start date (defaults to Jan 1 of current year)
   * @param semesterEnd Optional semester end date (defaults to June 30 of current year)
   * @returns Promise<TimetableImportResult>
   */
  async parseFile(
    file: File,
    semesterStart?: string,
    semesterEnd?: string
  ): Promise<TimetableImportResult> {
    const fileType = file.type.toLowerCase();
    const fileName = file.name.toLowerCase();

    // Only support Excel files
    if (!(fileType === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
        fileType === 'application/vnd.ms-excel' ||
        fileName.endsWith('.xlsx') || fileName.endsWith('.xls'))) {
      throw new Error('Unsupported file type. Please use Excel (.xlsx, .xls) files only.');
    }

    const entries = await this.parseExcel(file);

    // Get current year for default semester dates
    const currentYear = new Date().getFullYear();
    const defaultStart = semesterStart || `${currentYear}-01-01`;
    const defaultEnd = semesterEnd || `${currentYear}-06-30`;

    return {
      semesterStart: defaultStart,
      semesterEnd: defaultEnd,
      entries
    };
  }

  /**
   * Parse Excel file
   * Looks for columns with headers like: Subject, Day, Start Time, End Time, Location
   */
  private async parseExcel(file: File): Promise<TimetableEntry[]> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const buffer = e.target?.result as ArrayBuffer;
          const workbook = XLSX.read(buffer, { type: 'array' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          
          // Read as JSON to automatically handle headers
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

          console.log('📊 Excel Parse Debug:');
          console.log(`   Total rows found: ${jsonData.length}`);
          
          if (jsonData.length === 0) {
            reject(new Error('Excel file appears to be empty. Make sure you have data rows below the header row.'));
            return;
          }

          console.log(`   Column headers detected: ${Object.keys(jsonData[0] as object).join(', ')}`);

          const entries: TimetableEntry[] = [];
          let skipCount = 0;

          for (let i = 0; i < jsonData.length; i++) {
            const row = jsonData[i];
            const entry = this.parseExcelRow(row);
            if (entry) {
              entries.push(entry);
            } else {
              skipCount++;
              console.log(`   Row ${i + 1} skipped (missing required fields or invalid format):`, row);
            }
          }

          console.log(`   ✓ Valid entries parsed: ${entries.length}`);
          console.log(`   ⚠ Rows skipped: ${skipCount}`);

          resolve(entries);
        } catch (error) {
          reject(new Error(`Failed to parse Excel file: ${error}`));
        }
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsArrayBuffer(file);
    });
  }

  /**
   * Parse a single Excel row into TimetableEntry
   * Handles various column name variations
   */
  private parseExcelRow(row: any): TimetableEntry | null {
    // Find columns by matching various possible header names
    const subjectKey = this.findKey(row, ['Subject', 'Course', 'Module', 'Class', 'Title']);
    const dayKey = this.findKey(row, ['Day', 'Weekday', 'Day of Week']);
    const startTimeKey = this.findKey(row, ['Start Time', 'Start', 'Begin', 'From', 'Start Time']);
    const endTimeKey = this.findKey(row, ['End Time', 'End', 'Finish', 'To', 'End Time']);
    const locationKey = this.findKey(row, ['Location', 'Room', 'Venue', 'Building']);
    const notesKey = this.findKey(row, ['Notes', 'Remarks', 'Comments']);

    // Check if all required keys are found
    if (!subjectKey || !dayKey || !startTimeKey || !endTimeKey) {
      return null;
    }

    // Skip if required fields are empty
    if (!row[subjectKey] || !row[dayKey] || !row[startTimeKey] || !row[endTimeKey]) {
      return null;
    }

    const title = String(row[subjectKey]).trim();
    const dayStr = String(row[dayKey]).trim();
    const startTime = String(row[startTimeKey]).trim();
    const endTime = String(row[endTimeKey]).trim();
    const location = locationKey ? String(row[locationKey]).trim() : undefined;
    const notes = notesKey ? String(row[notesKey]).trim() : undefined;

    // Parse and normalize day
    const day = this.normalizeDay(dayStr);
    if (!day) return null;

    // Validate time format
    if (!this.isValidTimeFormat(startTime) || !this.isValidTimeFormat(endTime)) {
      return null;
    }

    return {
      day,
      startTime: this.normalizeTime(startTime),
      endTime: this.normalizeTime(endTime),
      title,
      location: location || undefined,
      notes: notes || undefined
    };
  }

  /**
   * Helper: normalize day name to 3-letter format
   */
  private normalizeDay(day: string): TimetableEntry['day'] | null {
    const normalized = day.substring(0, 3).toUpperCase();
    const validDays: TimetableEntry['day'][] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    
    if (validDays.includes(normalized as TimetableEntry['day'])) {
      return normalized as TimetableEntry['day'];
    }
    return null;
  }

  /**
   * Helper: normalize time to HH:mm format
   */
  private normalizeTime(time: string): string {
    // Handle various formats: 9:00, 09:00, 9am, 2:30pm, etc.
    time = time.trim().toLowerCase();
    
    // Remove AM/PM and spaces
    time = time.replace(/\s*(am|pm)\s*/i, '');
    
    // Split by colon
    const parts = time.split(':');
    if (parts.length !== 2) return time;
    
    let hours = parseInt(parts[0], 10);
    let minutes = parseInt(parts[1], 10);
    
    if (isNaN(hours) || isNaN(minutes)) return time;
    
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
  }

  /**
   * Helper: check if time format is valid
   */
  private isValidTimeFormat(time: string): boolean {
    const pattern = /^(\d{1,2}):(\d{2})$/;
    const match = time.match(pattern);
    if (!match) return false;
    
    const hours = parseInt(match[1], 10);
    const minutes = parseInt(match[2], 10);
    
    return hours >= 0 && hours < 24 && minutes >= 0 && minutes < 60;
  }

  /**
   * Helper: find key in object by checking multiple possible names (case-insensitive)
   */
  private findKey(obj: any, possibleNames: string[]): string | null {
    const objKeys = Object.keys(obj);
    
    for (const possibleName of possibleNames) {
      for (const objKey of objKeys) {
        if (objKey.toLowerCase().includes(possibleName.toLowerCase())) {
          return objKey;
        }
      }
    }
    
    return objKeys[0] || null; // Default to first key if nothing matches
  }

  /**
   * Generate calendar event dates for a timetable entry
   * Creates an event for every matching weekday between semesterStart and semesterEnd
   */
  generateDateTimeForEntry(
    entry: TimetableEntry,
    semesterStart: string,
    semesterEnd: string
  ): string[] {
    const dateTimes: string[] = [];
    const start = new Date(semesterStart);
    const end = new Date(semesterEnd);

    // Map day names to JavaScript getDay() values (0=Sun, 1=Mon, etc.)
    const dayMap: { [key in TimetableEntry['day']]: number } = {
      'Sun': 0,
      'Mon': 1,
      'Tue': 2,
      'Wed': 3,
      'Thu': 4,
      'Fri': 5,
      'Sat': 6
    };

    const targetDayOfWeek = dayMap[entry.day];
    const [hour, minute] = entry.startTime.split(':').map(Number);

    // Iterate through each day from start to end
    const current = new Date(start);
    while (current <= end) {
      // If this is the target day of week, create a datetime
      if (current.getDay() === targetDayOfWeek) {
        const year = current.getFullYear();
        const month = String(current.getMonth() + 1).padStart(2, '0');
        const day = String(current.getDate()).padStart(2, '0');
        const dateStr = `${year}-${month}-${day}`;
        const timeStr = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
        const isoDateTime = `${dateStr}T${timeStr}`;
        
        dateTimes.push(isoDateTime);
      }
      
      // Move to next day
      current.setDate(current.getDate() + 1);
    }

    return dateTimes;
  }
}
