import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { ClubService, Club } from '../../services/club.service';
import { AuthService, User } from '../../services/auth.service';
import { UserService } from '../../services/user.service';

@Component({
  selector: 'app-clubs',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule],
  template: `
    <div class="p-8">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-4xl font-bold text-gray-900 dark:text-gray-100"><mat-icon class="align-middle mr-2">target</mat-icon>Clubs & Societies</h1>
        <p class="text-gray-600 mt-2">Connect with students who share your interests</p>
      </div>

      <!-- Admin Create Club Button -->
      <div *ngIf="currentUser?.role === 'admin'" class="mb-8">
        <button (click)="toggleCreateForm()"
                class="px-6 py-3 bg-yellow-600 hover:bg-yellow-700 text-white font-semibold rounded-lg transition flex items-center gap-2">
          <mat-icon *ngIf="!showCreateForm">add</mat-icon>
          <mat-icon *ngIf="showCreateForm">close</mat-icon>
          {{ showCreateForm ? 'Cancel' : 'Create Club' }}
        </button>
      </div>

      <!-- Non-Admin Message -->
      <div *ngIf="currentUser && currentUser.role !== 'admin'" class="mb-8 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p class="text-blue-800 flex items-center gap-2"><mat-icon class="text-blue-600">info</mat-icon><strong>Club Member:</strong> Browse and join clubs below. Only admins can create new clubs.</p>
      </div>

      <!-- Create Club Form (Admin Only) -->
      <div *ngIf="showCreateForm && currentUser?.role === 'admin'" class="mb-8 bg-white rounded-lg shadow-md p-6 border border-gray-200">
        <h2 class="text-2xl font-bold text-gray-900 mb-6">Create New Club</h2>
        <form (ngSubmit)="createClub()" class="space-y-4">
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-2">Club Name *</label>
            <input type="text" placeholder="Enter club name" [(ngModel)]="newClub.name" name="name"
                   class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-600"
                   required>
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-2">Description *</label>
            <textarea placeholder="Enter club description" [(ngModel)]="newClub.description" name="description"
                      class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-600"
                      rows="4" required></textarea>
          </div>

          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-2">Member Limit (Optional)</label>
            <input type="number" placeholder="Leave empty for unlimited members" [(ngModel)]="newClub.memberLimit" name="memberLimit"
                   class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-600"
                   min="1">
            <p class="text-xs text-gray-600 mt-1">Set how many students can join this club. Leave empty for no limit.</p>
          </div>

          <!-- Executive Positions -->
          <div class="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <h3 class="text-lg font-semibold text-gray-900 mb-4">Club Executive Board</h3>
            
            <!-- President (Optional) -->
            <div class="mb-4">
              <label class="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1"><mat-icon class="text-gray-600">person</mat-icon>President</label>
              <div class="relative">
                <input type="text" placeholder="Search and select president..." 
                       [(ngModel)]="presidentSearch" name="presidentSearch"
                       (input)="onPositionSearch('president')"
                       (focus)="showPresidentDropdown = true"
                       class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-600">
                <div *ngIf="showPresidentDropdown" class="absolute top-full left-0 right-0 bg-white border border-gray-300 rounded-lg shadow-lg mt-1 z-10 max-h-48 overflow-y-auto">
                  <div *ngFor="let user of filteredPresidents" (click)="selectPresident(user)" 
                       class="px-4 py-2 hover:bg-yellow-100 cursor-pointer border-b border-gray-200">
                    <div class="font-semibold text-gray-900">{{ user.name }}</div>
                    <div class="text-xs text-gray-600">{{ user.email }}</div>
                    <div class="text-xs text-gray-500" *ngIf="user.studentId">ID: {{ user.studentId }}</div>
                  </div>
                  <div *ngIf="filteredPresidents.length === 0" class="px-4 py-2 text-gray-600 text-sm">No users found</div>
                </div>
              </div>
              <div *ngIf="newClub.executives.president" class="mt-2 text-sm text-green-600 flex items-center gap-1">
                <mat-icon class="text-green-600">check_circle</mat-icon>Selected: {{ getSelectedUserName(newClub.executives.president) }}
              </div>
            </div>

            <!-- Vice President (Optional) -->
            <div class="mb-4">
              <label class="block text-sm font-semibold text-gray-700 mb-2">Vice President</label>
              <div class="relative">
                <input type="text" placeholder="Search and select vice president..." 
                       [(ngModel)]="vicepresidentSearch" name="vicepresidentSearch"
                       (input)="onPositionSearch('vicePresident')"
                       (focus)="showVicepresidentDropdown = true"
                       class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-600">
                <div *ngIf="showVicepresidentDropdown" class="absolute top-full left-0 right-0 bg-white border border-gray-300 rounded-lg shadow-lg mt-1 z-10 max-h-48 overflow-y-auto">
                  <div *ngFor="let user of filteredVicePresidents" (click)="selectPosition('vicePresident', user)" 
                       class="px-4 py-2 hover:bg-yellow-100 cursor-pointer border-b border-gray-200">
                    <div class="font-semibold text-gray-900">{{ user.name }}</div>
                    <div class="text-xs text-gray-600">{{ user.email }}</div>
                    <div class="text-xs text-gray-500" *ngIf="user.studentId">ID: {{ user.studentId }}</div>
                  </div>
                  <div *ngIf="filteredVicePresidents.length === 0" class="px-4 py-2 text-gray-600 text-sm">No users found</div>
                </div>
              </div>
              <div *ngIf="newClub.executives.vicePresident" class="mt-2 text-sm text-green-600 flex items-center gap-1">
                <mat-icon class="text-green-600">check_circle</mat-icon>Selected: {{ getSelectedUserName(newClub.executives.vicePresident) }}
              </div>
            </div>

            <!-- Public Relations Officer (Optional) -->
            <div class="mb-4">
              <label class="block text-sm font-semibold text-gray-700 mb-2">Public Relations Officer</label>
              <div class="relative">
                <input type="text" placeholder="Search and select PRO..." 
                       [(ngModel)]="proSearch" name="proSearch"
                       (input)="onPositionSearch('publicRelationsOfficer')"
                       (focus)="showProDropdown = true"
                       class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-600">
                <div *ngIf="showProDropdown" class="absolute top-full left-0 right-0 bg-white border border-gray-300 rounded-lg shadow-lg mt-1 z-10 max-h-48 overflow-y-auto">
                  <div *ngFor="let user of filteredPros" (click)="selectPosition('publicRelationsOfficer', user)" 
                       class="px-4 py-2 hover:bg-yellow-100 cursor-pointer border-b border-gray-200">
                    <div class="font-semibold text-gray-900">{{ user.name }}</div>
                    <div class="text-xs text-gray-600">{{ user.email }}</div>
                    <div class="text-xs text-gray-500" *ngIf="user.studentId">ID: {{ user.studentId }}</div>
                  </div>
                  <div *ngIf="filteredPros.length === 0" class="px-4 py-2 text-gray-600 text-sm">No users found</div>
                </div>
              </div>
              <div *ngIf="newClub.executives.publicRelationsOfficer" class="mt-2 text-sm text-green-600 flex items-center gap-1">
                <mat-icon class="text-green-600">check_circle</mat-icon>Selected: {{ getSelectedUserName(newClub.executives.publicRelationsOfficer) }}
              </div>
            </div>

            <!-- Treasurer (Optional) -->
            <div class="mb-4">
              <label class="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1"><mat-icon class="text-gray-600">attach_money</mat-icon>Treasurer</label>
              <div class="relative">
                <input type="text" placeholder="Search and select treasurer..." 
                       [(ngModel)]="treasurerSearch" name="treasurerSearch"
                       (input)="onPositionSearch('treasurer')"
                       (focus)="showTreasurerDropdown = true"
                       class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-600">
                <div *ngIf="showTreasurerDropdown" class="absolute top-full left-0 right-0 bg-white border border-gray-300 rounded-lg shadow-lg mt-1 z-10 max-h-48 overflow-y-auto">
                  <div *ngFor="let user of filteredTreasurers" (click)="selectPosition('treasurer', user)" 
                       class="px-4 py-2 hover:bg-yellow-100 cursor-pointer border-b border-gray-200">
                    <div class="font-semibold text-gray-900">{{ user.name }}</div>
                    <div class="text-xs text-gray-600">{{ user.email }}</div>
                    <div class="text-xs text-gray-500" *ngIf="user.studentId">ID: {{ user.studentId }}</div>
                  </div>
                  <div *ngIf="filteredTreasurers.length === 0" class="px-4 py-2 text-gray-600 text-sm">No users found</div>
                </div>
              </div>
              <div *ngIf="newClub.executives.treasurer" class="mt-2 text-sm text-green-600 flex items-center gap-1">
                <mat-icon class="text-green-600">check_circle</mat-icon>Selected: {{ getSelectedUserName(newClub.executives.treasurer) }}
              </div>
            </div>

            <!-- Secretary (Optional) -->
            <div class="mb-4">
              <label class="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1"><mat-icon class="text-gray-600">description</mat-icon>Secretary</label>
              <div class="relative">
                <input type="text" placeholder="Search and select secretary..." 
                       [(ngModel)]="secretarySearch" name="secretarySearch"
                       (input)="onPositionSearch('secretary')"
                       (focus)="showSecretaryDropdown = true"
                       class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-600">
                <div *ngIf="showSecretaryDropdown" class="absolute top-full left-0 right-0 bg-white border border-gray-300 rounded-lg shadow-lg mt-1 z-10 max-h-48 overflow-y-auto">
                  <div *ngFor="let user of filteredSecretaries" (click)="selectPosition('secretary', user)" 
                       class="px-4 py-2 hover:bg-yellow-100 cursor-pointer border-b border-gray-200">
                    <div class="font-semibold text-gray-900">{{ user.name }}</div>
                    <div class="text-xs text-gray-600">{{ user.email }}</div>
                    <div class="text-xs text-gray-500" *ngIf="user.studentId">ID: {{ user.studentId }}</div>
                  </div>
                  <div *ngIf="filteredSecretaries.length === 0" class="px-4 py-2 text-gray-600 text-sm">No users found</div>
                </div>
              </div>
              <div *ngIf="newClub.executives.secretary" class="mt-2 text-sm text-green-600 flex items-center gap-1">
                <mat-icon class="text-green-600">check_circle</mat-icon>Selected: {{ getSelectedUserName(newClub.executives.secretary) }}
              </div>
            </div>

            <!-- Event Manager (Optional) -->
            <div class="mb-4">
              <label class="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1"><mat-icon class="text-gray-600">event</mat-icon>Event Manager</label>
              <div class="relative">
                <input type="text" placeholder="Search and select event manager..." 
                       [(ngModel)]="eventmanagerSearch" name="eventmanagerSearch"
                       (input)="onPositionSearch('eventManager')"
                       (focus)="showEventmanagerDropdown = true"
                       class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-600">
                <div *ngIf="showEventmanagerDropdown" class="absolute top-full left-0 right-0 bg-white border border-gray-300 rounded-lg shadow-lg mt-1 z-10 max-h-48 overflow-y-auto">
                  <div *ngFor="let user of filteredEventManagers" (click)="selectPosition('eventManager', user)" 
                       class="px-4 py-2 hover:bg-yellow-100 cursor-pointer border-b border-gray-200">
                    <div class="font-semibold text-gray-900">{{ user.name }}</div>
                    <div class="text-xs text-gray-600">{{ user.email }}</div>
                    <div class="text-xs text-gray-500" *ngIf="user.studentId">ID: {{ user.studentId }}</div>
                  </div>
                  <div *ngIf="filteredEventManagers.length === 0" class="px-4 py-2 text-gray-600 text-sm">No users found</div>
                </div>
              </div>
              <div *ngIf="newClub.executives.eventManager" class="mt-2 text-sm text-green-600 flex items-center gap-1">
                <mat-icon class="text-green-600">check_circle</mat-icon>Selected: {{ getSelectedUserName(newClub.executives.eventManager) }}
              </div>
            </div>
          </div>

          <div class="flex gap-4">
            <button type="submit" [disabled]="isCreating"
                    class="px-6 py-2 bg-yellow-600 hover:bg-yellow-700 text-white font-semibold rounded-lg transition disabled:opacity-50">
              {{ isCreating ? 'Creating...' : 'Create Club' }}
            </button>
            <button type="button" (click)="toggleCreateForm()"
                    class="px-6 py-2 bg-gray-300 hover:bg-gray-400 text-gray-900 font-semibold rounded-lg transition">
              Cancel
            </button>
          </div>
          <div *ngIf="errorMessage" class="text-red-600 text-sm mt-2">{{ errorMessage }}</div>
          <div *ngIf="successMessage" class="text-green-600 text-sm mt-2">{{ successMessage }}</div>
        </form>
      </div>

      <!-- Search & Filter -->
      <div class="mb-8 relative">
        <input type="text" placeholder="Search clubs..."
               [(ngModel)]="clubSearchQuery" name="clubSearchQuery"
               (input)="onClubSearch()"
               (focus)="showClubsDropdown = true"
               (blur)="closeClubDropdown()"
               class="w-full px-6 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-600">
        
        <!-- Clubs Dropdown -->
        <div *ngIf="showClubsDropdown && clubSearchQuery.trim() !== ''" class="absolute top-full left-0 right-0 bg-white border border-gray-300 rounded-lg shadow-lg mt-1 z-10 max-h-64 overflow-y-auto">
          <div *ngFor="let club of filteredClubs" (click)="selectClub(club)" 
               class="px-6 py-3 hover:bg-yellow-100 cursor-pointer border-b border-gray-200">
            <div class="font-semibold text-gray-900">{{ club.name }}</div>
            <div class="text-sm text-gray-600">{{ club.description || 'A great club community' }}</div>
            <div class="text-xs text-gray-500 mt-1 flex justify-between">
              <span>Members: {{ club.memberCount || 0 }}<span *ngIf="club.memberLimit"> / {{ club.memberLimit }}</span></span>
              <span *ngIf="isClubFull(club)" class="text-red-600 font-semibold">Full</span>
            </div>
          </div>
          <div *ngIf="filteredClubs.length === 0" class="px-6 py-3 text-gray-600 text-sm">No clubs found</div>
        </div>
      </div>

      <!-- Clubs Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div *ngFor="let club of clubs"
             [attr.data-club-id]="club.id"
             [ngClass]="{'ring-4 ring-yellow-400 shadow-2xl bg-yellow-50': highlightedClubId === club.id}"
             class="bg-white rounded-lg shadow-sm hover:shadow-lg transition border border-gray-200 p-6">
          <!-- Club Avatar -->
          <div class="w-16 h-16 rounded-full mb-4 bg-gradient-to-br"
               [style.background]="'linear-gradient(135deg, #0D3058, #A38755)'"></div>
          
          <!-- Club Info -->
          <h3 class="text-xl font-bold text-gray-900 dark:text-gray-100">{{ club.name }}</h3>
          <p class="text-sm text-gray-600 mt-1">{{ club.description || 'A great club community' }}</p>
          
          <!-- President -->
          <div class="mt-4 pt-4 border-t border-gray-200">
            <p class="text-xs text-gray-600">President</p>
            <p class="text-sm font-semibold text-gray-900">{{ club.presidentName }}</p>
          </div>

          <!-- Members Count -->
          <div class="flex justify-between items-center mt-4">
            <span class="text-sm text-gray-600 flex items-center gap-1">
              <mat-icon class="text-gray-600">people</mat-icon>{{ club.memberCount || 0 }} member{{ (club.memberCount || 0) !== 1 ? 's' : '' }}
              <span *ngIf="club.memberLimit">({{ club.memberLimit }} max)</span>
            </span>
            <!-- Show buttons only to logged-in users -->
            <button 
              *ngIf="currentUser && (!isClubFull(club) || isUserMemberOfClub(club.id))"
              [disabled]="isClubFull(club) && !isUserMemberOfClub(club.id)"
              (click)="isUserMemberOfClub(club.id) ? leaveClub(club.id) : joinClub(club.id)"
              class="px-4 py-2 text-white font-semibold rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
              [ngClass]="isUserMemberOfClub(club.id) ? 'bg-red-600 hover:bg-red-700 disabled:hover:bg-red-600' : (isClubFull(club) ? 'bg-gray-400' : 'bg-yellow-600 hover:bg-yellow-700')">
              <mat-icon *ngIf="!isUserMemberOfClub(club.id)">add</mat-icon>
              <mat-icon *ngIf="isUserMemberOfClub(club.id)">close</mat-icon>
              {{ isUserMemberOfClub(club.id) ? 'Leave Club' : 'Join Club' }}
            </button>
            <button 
              *ngIf="isClubFull(club) && !isUserMemberOfClub(club.id) && currentUser"
              disabled
              class="px-4 py-2 text-white font-semibold rounded-lg bg-gray-400 cursor-not-allowed">
              Club Full
            </button>
            <!-- Show login prompt for non-logged-in users -->
            <button 
              *ngIf="!currentUser"
              disabled
              class="px-4 py-2 text-white font-semibold rounded-lg bg-gray-400 cursor-not-allowed text-sm">
              Login to Join
            </button>
          </div>
        </div>
      </div>

      <div *ngIf="clubs.length === 0" class="text-center py-12">
        <p class="text-gray-600 text-lg">No clubs found</p>
      </div>
    </div>
  `,
  styles: []
})
export class ClubsComponent implements OnInit {
  clubs: Club[] = [];
  filteredClubs: Club[] = [];
  users: User[] = [];
  currentUser: User | null = null;
  showCreateForm = false;
  isCreating = false;
  errorMessage = '';
  successMessage = '';
  clubSearchQuery = '';
  showClubsDropdown = false;
  highlightedClubId: number | null = null;

  // Search queries for each position
  presidentSearch = '';
  vicepresidentSearch = '';
  proSearch = '';
  treasurerSearch = '';
  secretarySearch = '';
  eventmanagerSearch = '';

  // Filtered lists for each position
  filteredPresidents: User[] = [];
  filteredVicePresidents: User[] = [];
  filteredPros: User[] = [];
  filteredTreasurers: User[] = [];
  filteredSecretaries: User[] = [];
  filteredEventManagers: User[] = [];

  // Dropdown visibility flags
  showPresidentDropdown = false;
  showVicepresidentDropdown = false;
  showProDropdown = false;
  showTreasurerDropdown = false;
  showSecretaryDropdown = false;
  showEventmanagerDropdown = false;

  newClub = {
    name: '',
    description: '',
    memberLimit: null as any,
    executives: {
      president: null as any,
      vicePresident: null as any,
      publicRelationsOfficer: null as any,
      treasurer: null as any,
      secretary: null as any,
      eventManager: null as any
    }
  };

  constructor(
    private clubService: ClubService,
    private authService: AuthService,
    private userService: UserService
  ) {}

  ngOnInit() {
    this.clubService.getClubs().subscribe(clubs => {
      this.clubs = clubs;
    });
    this.authService.getCurrentUser().subscribe(user => {
      this.currentUser = user;
    });
    this.userService.getAllUsers().subscribe(users => {
      // Filter to show only student and non-admin users
      this.users = users.filter(user => user.role !== 'admin');
      this.initializeFilters();
    });
  }

  initializeFilters() {
    this.filteredPresidents = this.users;
    this.filteredVicePresidents = this.getAvailableUsersForPosition('vicePresident');
    this.filteredPros = this.getAvailableUsersForPosition('publicRelationsOfficer');
    this.filteredTreasurers = this.getAvailableUsersForPosition('treasurer');
    this.filteredSecretaries = this.getAvailableUsersForPosition('secretary');
    this.filteredEventManagers = this.getAvailableUsersForPosition('eventManager');
  }

  toggleCreateForm() {
    this.showCreateForm = !this.showCreateForm;
    this.errorMessage = '';
    this.successMessage = '';
    if (!this.showCreateForm) {
      this.resetForm();
    }
  }

  resetForm() {
    this.newClub = {
      name: '',
      description: '',
      memberLimit: null as any,
      executives: {
        president: null as any,
        vicePresident: null as any,
        publicRelationsOfficer: null as any,
        treasurer: null as any,
        secretary: null as any,
        eventManager: null as any
      }
    };
    this.presidentSearch = '';
    this.vicepresidentSearch = '';
    this.proSearch = '';
    this.treasurerSearch = '';
    this.secretarySearch = '';
    this.eventmanagerSearch = '';
    this.initializeFilters();
    this.closeAllDropdowns();
  }

  onPositionSearch(position: string) {
    const searchQuery = this.getSearchQuery(position).toLowerCase().trim();
    const available = this.getAvailableUsersForPosition(position);

    if (searchQuery === '') {
      this.setFilteredList(position, available);
    } else {
      const filtered = available.filter(user =>
        user.name.toLowerCase().includes(searchQuery) || 
        user.email.toLowerCase().includes(searchQuery) ||
        (user.studentId && user.studentId.toLowerCase().includes(searchQuery))
      );
      this.setFilteredList(position, filtered);
    }
  }

  selectPresident(user: User) {
    this.newClub.executives.president = user.id;
    this.presidentSearch = user.name;
    this.showPresidentDropdown = false;
    this.initializeFilters();
  }

  selectPosition(position: string, user: User) {
    this.setExecutive(position, user.id);
    this.setSearchQuery(position, user.name);
    this.closeDropdown(position);
    this.initializeFilters();
  }

  getSelectedUserName(userId: number): string {
    const user = this.users.find(u => u.id === userId);
    return user ? user.name : '';
  }

  getAvailableUsersForPosition(position: string): User[] {
    const selectedIds = this.getSelectedUserIds();
    return this.users.filter(user => !selectedIds.includes(user.id));
  }

  getSelectedUserIds(): number[] {
    const selected = [];
    if (this.newClub.executives.president) selected.push(this.newClub.executives.president);
    if (this.newClub.executives.vicePresident) selected.push(this.newClub.executives.vicePresident);
    if (this.newClub.executives.publicRelationsOfficer) selected.push(this.newClub.executives.publicRelationsOfficer);
    if (this.newClub.executives.treasurer) selected.push(this.newClub.executives.treasurer);
    if (this.newClub.executives.secretary) selected.push(this.newClub.executives.secretary);
    if (this.newClub.executives.eventManager) selected.push(this.newClub.executives.eventManager);
    return selected;
  }

  private getSearchQuery(position: string): string {
    switch(position) {
      case 'president': return this.presidentSearch;
      case 'vicePresident': return this.vicepresidentSearch;
      case 'publicRelationsOfficer': return this.proSearch;
      case 'treasurer': return this.treasurerSearch;
      case 'secretary': return this.secretarySearch;
      case 'eventManager': return this.eventmanagerSearch;
      default: return '';
    }
  }

  private setSearchQuery(position: string, value: string) {
    switch(position) {
      case 'president': this.presidentSearch = value; break;
      case 'vicePresident': this.vicepresidentSearch = value; break;
      case 'publicRelationsOfficer': this.proSearch = value; break;
      case 'treasurer': this.treasurerSearch = value; break;
      case 'secretary': this.secretarySearch = value; break;
      case 'eventManager': this.eventmanagerSearch = value; break;
    }
  }

  private setFilteredList(position: string, users: User[]) {
    switch(position) {
      case 'president': this.filteredPresidents = users; break;
      case 'vicePresident': this.filteredVicePresidents = users; break;
      case 'publicRelationsOfficer': this.filteredPros = users; break;
      case 'treasurer': this.filteredTreasurers = users; break;
      case 'secretary': this.filteredSecretaries = users; break;
      case 'eventManager': this.filteredEventManagers = users; break;
    }
  }

  private setExecutive(position: string, userId: number) {
    switch(position) {
      case 'president': this.newClub.executives.president = userId; break;
      case 'vicePresident': this.newClub.executives.vicePresident = userId; break;
      case 'publicRelationsOfficer': this.newClub.executives.publicRelationsOfficer = userId; break;
      case 'treasurer': this.newClub.executives.treasurer = userId; break;
      case 'secretary': this.newClub.executives.secretary = userId; break;
      case 'eventManager': this.newClub.executives.eventManager = userId; break;
    }
  }

  private closeDropdown(position: string) {
    switch(position) {
      case 'president': this.showPresidentDropdown = false; break;
      case 'vicePresident': this.showVicepresidentDropdown = false; break;
      case 'publicRelationsOfficer': this.showProDropdown = false; break;
      case 'treasurer': this.showTreasurerDropdown = false; break;
      case 'secretary': this.showSecretaryDropdown = false; break;
      case 'eventManager': this.showEventmanagerDropdown = false; break;
    }
  }

  private closeAllDropdowns() {
    this.showPresidentDropdown = false;
    this.showVicepresidentDropdown = false;
    this.showProDropdown = false;
    this.showTreasurerDropdown = false;
    this.showSecretaryDropdown = false;
    this.showEventmanagerDropdown = false;
  }

  onClubSearch() {
    const query = this.clubSearchQuery.toLowerCase().trim();
    if (query === '') {
      this.filteredClubs = [];
    } else {
      this.filteredClubs = this.clubs.filter(club =>
        club.name.toLowerCase().includes(query) ||
        club.description.toLowerCase().includes(query)
      );
    }
  }

  selectClub(club: Club) {
    this.clubSearchQuery = club.name;
    this.showClubsDropdown = false;
    this.filteredClubs = [];
    this.highlightedClubId = club.id;
    
    // Scroll to the selected club card
    setTimeout(() => {
      const clubCard = document.querySelector(`[data-club-id="${club.id}"]`);
      if (clubCard) {
        clubCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 100);
    
    // Remove highlight after 2 seconds
    setTimeout(() => {
      this.highlightedClubId = null;
    }, 2000);
  }

  closeClubDropdown() {
    setTimeout(() => {
      this.showClubsDropdown = false;
    }, 200);
  }

  createClub() {
    if (!this.newClub.name.trim() || !this.newClub.description.trim()) {
      this.errorMessage = 'Club name and description are required';
      return;
    }

    if (!this.currentUser) {
      this.errorMessage = 'You must be logged in to create a club';
      return;
    }

    this.isCreating = true;
    this.errorMessage = '';

    const clubData = {
      name: this.newClub.name,
      description: this.newClub.description,
      presidentId: this.newClub.executives.president || null,
      executives: this.newClub.executives,
      memberLimit: this.newClub.memberLimit || null
    };

    this.clubService.createClubRaw(clubData).subscribe({
      next: () => {
        this.successMessage = 'Club created successfully!';
        this.resetForm();
        this.showCreateForm = false;
        this.isCreating = false;
        setTimeout(() => {
          this.successMessage = '';
        }, 3000);
      },
      error: (error) => {
        this.errorMessage = error?.error?.message || 'Failed to create club. Please try again.';
        console.error('Club creation error:', error);
        this.isCreating = false;
      }
    });
  }

  isUserMemberOfClub(clubId: number): boolean {
    if (!this.currentUser) return false;
    const club = this.clubs.find(c => c.id === clubId);
    return club && club.members ? club.members.includes(this.currentUser.id) : false;
  }

  isClubFull(club: Club): boolean {
    return club.memberLimit ? (club.memberCount || 0) >= club.memberLimit : false;
  }

  joinClub(clubId: number) {
    if (!this.currentUser) {
      this.errorMessage = 'You must be logged in to join a club';
      return;
    }

    this.clubService.joinClub(clubId, this.currentUser.id).subscribe({
      next: () => {
        this.successMessage = 'Successfully joined the club!';
        setTimeout(() => {
          this.successMessage = '';
        }, 2000);
      },
      error: (error) => {
        this.errorMessage = error?.error?.message || 'Failed to join club. Please try again.';
        setTimeout(() => {
          this.errorMessage = '';
        }, 2000);
      }
    });
  }

  leaveClub(clubId: number) {
    if (!this.currentUser) {
      this.errorMessage = 'You must be logged in to leave a club';
      return;
    }

    this.clubService.leaveClub(clubId, this.currentUser.id).subscribe({
      next: () => {
        this.successMessage = 'Successfully left the club!';
        setTimeout(() => {
          this.successMessage = '';
        }, 2000);
      },
      error: (error) => {
        this.errorMessage = error?.error?.message || 'Failed to leave club. Please try again.';
        setTimeout(() => {
          this.errorMessage = '';
        }, 2000);
      }
    });
  }
}
