import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { AuthService, User } from '../../services/auth.service';
import { UserService } from '../../services/user.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule],
  template: `
    <div class="p-8 max-w-2xl mx-auto bg-light-bg dark:bg-dark-bg transition-colors duration-300">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-4xl font-bold text-gray-900 dark:text-gray-100"><mat-icon class="align-middle mr-2">account_circle</mat-icon>My Profile</h1>
      </div>

      <!-- Profile Card -->
      <div class="bg-white dark:bg-dark-card rounded-lg shadow-sm border border-gray-200 dark:border-dark-border p-8 transition-colors duration-300">
        <!-- Avatar -->
        <div class="flex flex-col items-center mb-8">
          <div class="relative inline-block">
            <img *ngIf="profileData.profilePicture" 
                 [src]="profileData.profilePicture" 
                 alt="Profile picture"
                 class="w-24 h-24 rounded-full object-cover mb-4 border-4 border-yellow-600">
            <div *ngIf="!profileData.profilePicture" 
                 class="w-24 h-24 rounded-full bg-gradient-to-br mb-4 border-4 border-gray-300"
                 [style.background]="'linear-gradient(135deg, #0D3058, #A38755)'"></div>
            <!-- Upload Picture Button -->
            <button type="button" 
                    (click)="fileInput.click()"
                    class="absolute bottom-0 right-0 bg-yellow-600 text-white px-3 py-2 rounded-full text-xs font-semibold cursor-pointer hover:bg-yellow-700 transition shadow-lg flex items-center justify-center">
              <mat-icon class="text-lg">camera_alt</mat-icon>
            </button>
            <input #fileInput
                   type="file" 
                   (change)="onProfilePictureSelected($event)" 
                   accept="image/*" 
                   class="hidden"
                   name="profilePicture">
          </div>
          <h2 class="text-2xl font-bold text-gray-900 dark:text-gray-100">{{ currentUser?.name }}</h2>
          <p class="text-gray-600 dark:text-gray-400 capitalize mt-1">{{ currentUser?.role }}</p>
        </div>

        <!-- Profile Info Form -->
        <form (ngSubmit)="updateProfile()" class="space-y-6">
          <!-- Email (Read-only) -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email</label>
            <input type="email" [value]="currentUser?.email" readonly
                   class="w-full px-4 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-dark-border rounded-lg text-gray-600 dark:text-dark-text">
          </div>

          <!-- Full Name -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Full Name</label>
            <input type="text" [(ngModel)]="profileData.name" name="name"
                   class="w-full px-4 py-2 border border-gray-300 dark:border-dark-border bg-white dark:bg-gray-700 text-gray-900 dark:text-dark-text rounded-lg focus:outline-none focus:ring-2 dark:focus:ring-yellow-500 transition">
          </div>

          <!-- Faculty/Department -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Faculty/Department</label>
            <select [(ngModel)]="profileData.faculty" name="faculty"
                    class="w-full px-4 py-2 border border-gray-300 dark:border-dark-border bg-white dark:bg-gray-700 text-gray-900 dark:text-dark-text rounded-lg focus:outline-none focus:ring-2 dark:focus:ring-yellow-500 max-h-64 overflow-y-auto transition">
              <option value="">Select Faculty</option>
              <!-- Faculty of Engineering -->
              <optgroup label="Faculty of Engineering (FOE)">
                <option value="FOE-CE">Civil Engineering</option>
                <option value="FOE-ME">Mechanical Engineering</option>
                <option value="FOE-EE">Electrical Engineering</option>
                <option value="FOE-CHE">Chemical Engineering</option>
                <option value="FOE-AE">Aerospace Engineering</option>
              </optgroup>
              <!-- Faculty of ICT -->
              <optgroup label="Faculty of ICT & Digital Transformation (FOICDT)">
                <option value="FOICDT-CS">Computer Science</option>
                <option value="FOICDT-IT">Information Technology</option>
                <option value="FOICDT-SE">Software Engineering</option>
                <option value="FOICDT-CSE">Cybersecurity</option>
                <option value="FOICDT-DT">Digital Transformation</option>
              </optgroup>
              <!-- Faculty of Science -->
              <optgroup label="Faculty of Science (FOS)">
                <option value="FOS-PH">Physics</option>
                <option value="FOS-CH">Chemistry</option>
                <option value="FOS-BIO">Biology</option>
                <option value="FOS-MATH">Mathematics</option>
                <option value="FOS-STAT">Statistics</option>
              </optgroup>
              <!-- Faculty of Agriculture -->
              <optgroup label="Faculty of Agriculture (FOA)">
                <option value="FOA-AGRO">Agronomy</option>
                <option value="FOA-ANIM">Animal Science</option>
                <option value="FOA-AP">Agricultural Processing</option>
                <option value="FOA-FRH">Food & Resource Health</option>
              </optgroup>
              <!-- Faculty of Medicine & Health Sciences -->
              <optgroup label="Faculty of Medicine & Health Sciences (FMHS)">
                <option value="FMHS-MED">Medicine</option>
                <option value="FMHS-NUR">Nursing</option>
                <option value="FMHS-PHARM">Pharmacy</option>
                <option value="FMHS-DEN">Dentistry</option>
                <option value="FMHS-PH">Public Health</option>
              </optgroup>
              <!-- Faculty of Law & Management -->
              <optgroup label="Faculty of Law & Management (FLM)">
                <option value="FLM-LAW">Law</option>
                <option value="FLM-BUS">Business Administration</option>
                <option value="FLM-ACC">Accounting</option>
                <option value="FLM-MKT">Marketing</option>
                <option value="FLM-FIN">Finance</option>
              </optgroup>
              <!-- Faculty of Social Sciences & Humanities -->
              <optgroup label="Faculty of Social Sciences & Humanities (FSSH)">
                <option value="FSSH-SOC">Sociology</option>
                <option value="FSSH-PSY">Psychology</option>
                <option value="FSSH-ENG">English & Literature</option>
                <option value="FSSH-HIST">History</option>
                <option value="FSSH-PHIL">Philosophy</option>
                <option value="FSSH-ADMIN">Public Administration</option>
              </optgroup>
              <!-- Centres & Institutes -->
              <optgroup label="Centres & Institutes">
                <option value="CITS">Centre for Information Technology & Systems (CITS)</option>
                <option value="CILL">Centre for Innovative & Lifelong Learning (CILL)</option>
                <option value="CSRI">Centre for Biomedical & Biomaterials Research (CSRI)</option>
                <option value="CONFUCIUS">Confucius Institute</option>
              </optgroup>
              <!-- Administrative Departments -->
              <optgroup label="Administrative Departments & Offices">
                <option value="DOCTORAL">Doctoral School</option>
                <option value="HR">Human Resources</option>
                <option value="IAO">International Affairs Office</option>
                <option value="PRO">Public Relations Office</option>
                <option value="QA">Quality Assurance</option>
              </optgroup>
            </select>
          </div>

          <!-- Student ID -->
          <div *ngIf="currentUser?.role === 'student'">
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Student ID</label>
            <div class="flex gap-4">
              <input type="text" [(ngModel)]="profileData.studentId" name="studentId"
                     placeholder="e.g., 2023001"
                     class="flex-1 px-4 py-2 border border-gray-300 dark:border-dark-border bg-white dark:bg-gray-700 text-gray-900 dark:text-dark-text rounded-lg focus:outline-none focus:ring-2 dark:focus:ring-yellow-500 transition">
              <label class="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <input type="checkbox" [(ngModel)]="profileData.isStudentIdPublic" name="isStudentIdPublic">
                Make public
              </label>
            </div>
          </div>

          <!-- Profile Visibility -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Profile Visibility</label>
            <select [(ngModel)]="profileData.profileVisibility" name="profileVisibility"
                    class="w-full px-4 py-2 border border-gray-300 dark:border-dark-border bg-white dark:bg-gray-700 text-gray-900 dark:text-dark-text rounded-lg focus:outline-none focus:ring-2 dark:focus:ring-yellow-500 transition">
              <option value="public">Public (Everyone can see)</option>
              <option value="hidden">Hidden (Read-only community access)</option>
            </select>
          </div>

          <!-- Save Button -->
          <div class="flex gap-4 pt-6 border-t border-gray-200">
            <button type="submit" class="px-6 py-2 text-white font-semibold rounded-lg"
                    style="background-color: #0D3058;">
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: []
})
export class ProfileComponent implements OnInit {
  currentUser: User | null = null;
  profileData: any = {
    name: '',
    faculty: '',
    studentId: '',
    isStudentIdPublic: false,
    profileVisibility: 'public',
    profilePicture: ''
  };

  constructor(
    private authService: AuthService,
    private userService: UserService,
    private toastService: ToastService
  ) {}

  ngOnInit() {
    this.authService.getCurrentUser().subscribe(user => {
      this.currentUser = user;
      if (user) {
        this.profileData = {
          name: user.name || '',
          faculty: user.faculty || '',
          studentId: user.studentId || '',
          isStudentIdPublic: user.profileVisibility === 'public',
          profileVisibility: user.profileVisibility || 'public',
          profilePicture: user.profilePicture || ''
        };
      }
    });
  }

  onProfilePictureSelected(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      this.toastService.error('Image size must be less than 5MB');
      return;
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      this.toastService.error('Please select a valid image file');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e: any) => {
      const img = new Image();
      img.onload = () => {
        // Compress image using canvas
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Set canvas size with max width of 300px to reduce file size
        const maxWidth = 300;
        const maxHeight = 300;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;
        ctx.drawImage(img, 0, 0, width, height);

        // Convert to JPEG with compression (0.8 quality)
        const compressedBase64 = canvas.toDataURL('image/jpeg', 0.8);
        this.profileData.profilePicture = compressedBase64;
        this.toastService.success('Image selected. Click "Save Changes" to update your profile picture');
      };
      img.src = e.target.result;
    };
    reader.onerror = () => {
      this.toastService.error('Failed to read image file');
    };
    reader.readAsDataURL(file);
  }

  updateProfile() {
    if (!this.currentUser) return;

    if (!this.profileData.name.trim()) {
      this.toastService.warning('Please enter your full name');
      return;
    }

    const updates = {
      name: this.profileData.name,
      faculty: this.profileData.faculty,
      studentId: this.profileData.studentId,
      profileVisibility: this.profileData.profileVisibility,
      profilePicture: this.profileData.profilePicture
    };

    this.userService.updateUser(this.currentUser.id, updates).subscribe({
      next: () => {
        this.toastService.success('Profile updated successfully');
        const updatedUser: any = { ...this.currentUser, ...updates };
        this.authService.setCurrentUser(updatedUser);
      },
      error: (error) => {
        console.error('Update error:', error);
        this.toastService.error('Failed to update profile');
      }
    });
  }
}
