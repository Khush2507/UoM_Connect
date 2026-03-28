import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { CommunityService, Post, Comment } from '../../services/community.service';
import { AuthService, User } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-community',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule],
  template: `
    <div class="p-8 max-w-2xl mx-auto bg-light-bg dark:bg-dark-bg transition-colors duration-300">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-4xl font-bold text-gray-900 dark:text-gray-100"><mat-icon class="align-middle mr-2">people</mat-icon>Community</h1>
        <p class="text-gray-600 dark:text-gray-400 mt-2">Share your thoughts with the UoM community</p>
      </div>

      <!-- Create Post -->
      <div *ngIf="!isProfileHidden" class="bg-white dark:bg-dark-card rounded-lg shadow-sm border border-gray-200 dark:border-dark-border p-6 mb-8 transition-colors duration-300">
        <div class="flex gap-4">
          <img *ngIf="currentUser?.profilePicture" 
               [src]="currentUser?.profilePicture" 
               alt="Profile"
               class="w-12 h-12 rounded-full object-cover">
          <div *ngIf="!currentUser?.profilePicture" class="w-12 h-12 rounded-full bg-gradient-to-br"
               [style.background]="'linear-gradient(135deg, #0D3058, #A38755)'"></div>
          <div class="flex-1">
            <textarea [(ngModel)]="newPostContent" name="content"
                      placeholder="What's on your mind?"
                      rows="3"
                      class="w-full px-4 py-2 border border-gray-300 dark:border-dark-border bg-white dark:bg-gray-700 text-gray-900 dark:text-dark-text rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-600 dark:focus:ring-yellow-500 resize-none transition"></textarea>
            
            <!-- Image Preview -->
            <div *ngIf="newPostImage" class="mt-4 rounded-lg overflow-hidden">
              <img [src]="newPostImage" alt="Post preview" class="w-full max-h-64 object-cover">
              <button (click)="removeImage()" class="mt-2 text-sm text-red-600 hover:text-red-800">Remove image</button>
            </div>

            <div class="flex justify-between items-center mt-4">
              <div class="flex gap-2 relative">
                <button type="button" (click)="triggerFileInput()" class="text-gray-600 hover:text-gray-900 transition cursor-pointer" title="Add image">
                  <mat-icon>image</mat-icon>
                </button>
                <button type="button" (click)="toggleEmojiPicker()" class="text-gray-600 hover:text-gray-900 transition cursor-pointer" title="Add emoji">
                  <mat-icon>insert_emoticon</mat-icon>
                </button>
                
                <!-- Emoji Picker -->
                <div *ngIf="showEmojiPicker" class="absolute top-full left-0 mt-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg shadow-xl p-6 z-10 w-80">
                  <div class="grid grid-cols-4 gap-4 max-h-80 overflow-y-auto">
                    <button *ngFor="let emoji of emojis"
                            type="button"
                            (click)="insertEmoji(emoji)"
                            class="text-3xl hover:bg-gray-100 dark:hover:bg-gray-600 p-3 rounded transition cursor-pointer flex items-center justify-center">
                      {{ emoji }}
                    </button>
                  </div>
                </div>
                
                <input #imageInput type="file" accept="image/*" (change)="onImageSelected($event)" style="display: none;">
              </div>
              <button (click)="createPost()"
                      class="px-6 py-2 text-white font-semibold rounded-lg transition"
                      style="background-color: #0D3058;"
                      (mouseenter)="onPostButtonHover($event)"
                      (mouseleave)="onPostButtonLeave($event)">
                Post
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Hidden Profile Notice -->
      <div *ngIf="isProfileHidden" class="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-8">
        <p class="text-yellow-800 font-semibold">� Your profile is hidden</p>
        <p class="text-yellow-700 text-sm mt-2">You can read community posts but cannot create new posts while your profile is in hidden mode. Change your profile visibility to public to enable posting.</p>
      </div>

      <!-- Feed -->
      <div class="space-y-6">
        <div *ngFor="let post of posts"
             class="bg-white dark:bg-dark-card rounded-lg shadow-sm border border-gray-200 dark:border-dark-border p-6 hover:shadow-lg transition">
          <!-- Post Header -->
          <div class="flex items-center justify-between gap-3 mb-4">
            <div class="flex items-center gap-3">
              <img *ngIf="post.profilePicture" 
                   [src]="post.profilePicture" 
                   alt="Profile"
                   class="w-12 h-12 rounded-full object-cover">
              <div *ngIf="!post.profilePicture" class="w-12 h-12 rounded-full bg-gradient-to-br"
                   [style.background]="'linear-gradient(135deg, #0D3058, #A38755)'"></div>
              <div>
                <h3 class="font-bold text-gray-900 dark:text-gray-100">{{ post.name }}</h3>
                <p class="text-xs text-gray-500 dark:text-gray-400">{{ post.createdAt | date:'short' }}</p>
              </div>
            </div>
            <button *ngIf="currentUser?.id === post.userId"
                    (click)="deletePost(post.id)"
                    class="text-gray-400 hover:text-red-600 transition">
              <mat-icon class="text-xl">close</mat-icon>
            </button>
          </div>

          <!-- Post Content -->
          <p class="text-gray-700 dark:text-gray-300 mb-4">{{ post.content }}</p>

          <!-- Post Image -->
          <div *ngIf="post.image" class="mb-4 rounded-lg overflow-hidden">
            <img [src]="post.image" alt="Post image" class="w-full">
          </div>

          <!-- Post Actions -->
          <div class="flex gap-6 text-gray-600 dark:text-gray-400 text-sm border-t border-gray-100 dark:border-dark-border pt-4 pb-4">
            <button (click)="toggleLike(post)" 
                    class="flex items-center gap-2 transition"
                    [class.text-red-600]="likedPostIds.has(post.id)"
                    [class.hover:text-red-600]="!likedPostIds.has(post.id)">
              <mat-icon [style.color]="likedPostIds.has(post.id) ? '#dc2626' : 'inherit'" class="cursor-pointer">
                {{ likedPostIds.has(post.id) ? 'favorite' : 'favorite_border' }}
              </mat-icon>
              {{ post.likes }}
            </button>
            <button (click)="toggleCommentSection(post.id)" 
                    class="flex items-center gap-2 hover:text-blue-600 transition">
              <mat-icon class="text-gray-600">chat_bubble</mat-icon>{{ post.comments }}
            </button>
          </div>

          <!-- Comments Section -->
          <div *ngIf="expandedCommentPosts.has(post.id)" class="border-t border-gray-100 dark:border-dark-border pt-4">
            <!-- Existing Comments -->
            <div class="space-y-4 mb-4 max-h-64 overflow-y-auto">
              <div *ngFor="let comment of postComments.get(post.id)" 
                   class="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <!-- Comment Header -->
                <div class="flex items-center justify-between gap-2 mb-2">
                  <div class="flex items-center gap-2">
                    <div *ngIf="!comment.profilePicture" class="w-8 h-8 rounded-full bg-gradient-to-br text-xs flex items-center justify-center"
                         [style.background]="'linear-gradient(135deg, #0D3058, #A38755)'"></div>
                    <img *ngIf="comment.profilePicture" 
                         [src]="comment.profilePicture" 
                         alt="Profile"
                         class="w-8 h-8 rounded-full object-cover">
                    <div>
                      <p class="font-semibold text-sm text-gray-900 dark:text-gray-100">{{ comment.name }}</p>
                      <p class="text-xs text-gray-500 dark:text-gray-400">{{ comment.createdAt | date:'short' }}</p>
                    </div>
                  </div>
                  <button *ngIf="currentUser?.id === comment.userId"
                          (click)="deleteComment(comment.id, post.id)"
                          class="text-gray-400 hover:text-red-600 transition">
                    <mat-icon class="text-lg">close</mat-icon>
                  </button>
                </div>

                <!-- Comment Content -->
                <p class="text-sm text-gray-700 dark:text-gray-300 mb-2">{{ comment.content }}</p>

                <!-- Comment Actions -->
                <button (click)="toggleCommentLike(comment)"
                        class="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 hover:text-blue-600 transition">
                  <mat-icon [style.color]="likedCommentIds.has(comment.id) ? '#2563eb' : 'inherit'" class="text-sm">
                    {{ likedCommentIds.has(comment.id) ? 'favorite' : 'favorite_border' }}
                  </mat-icon>
                  {{ comment.likes }}
                </button>
              </div>
            </div>

            <!-- Comment Input -->
            <div *ngIf="!isProfileHidden" class="flex gap-3 border-t border-gray-100 dark:border-dark-border pt-4">
              <img *ngIf="currentUser?.profilePicture" 
                   [src]="currentUser?.profilePicture" 
                   alt="Profile"
                   class="w-8 h-8 rounded-full object-cover">
              <div *ngIf="!currentUser?.profilePicture" class="w-8 h-8 rounded-full bg-gradient-to-br"
                   [style.background]="'linear-gradient(135deg, #0D3058, #A38755)'"></div>
              <div class="flex-1 flex gap-2">
                <input type="text" 
                       [ngModel]="commentInputs.get(post.id) || ''"
                       (ngModelChange)="commentInputs.set(post.id, $event)"
                       [name]="'comment-' + post.id"
                       placeholder="Write a comment..."
                       class="flex-1 px-3 py-2 border border-gray-300 dark:border-dark-border bg-white dark:bg-gray-700 text-gray-900 dark:text-dark-text rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-600 text-sm"
                       (keyup.enter)="createComment(post.id)">
                <button (click)="createComment(post.id)"
                        class="px-4 py-2 text-white font-semibold rounded-lg text-sm transition"
                        style="background-color: #0D3058;"
                        (mouseenter)="onPostButtonHover($event)"
                        (mouseleave)="onPostButtonLeave($event)">
                  Post
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div *ngIf="posts.length === 0" class="text-center py-12">
        <p class="text-gray-600 dark:text-gray-400 text-lg">No posts yet. Be the first to share!</p>
      </div>
    </div>
  `,
  styles: []
})
export class CommunityComponent implements OnInit {
  posts: Post[] = [];
  currentUser: User | null = null;
  newPostContent = '';
  newPostImage?: string;
  isProfileHidden = false;
  likedPostIds: Set<number> = new Set();
  postComments: Map<number, Comment[]> = new Map();
  commentInputs: Map<number, string> = new Map();
  likedCommentIds: Set<number> = new Set();
  expandedCommentPosts: Set<number> = new Set();
  showEmojiPicker = false;
  emojis = ['😀', '😂', '😍', '🤔', '😢', '😡', '👍', '👎', '🎉', '🎊', '❤️', '💔', '✨', '🔥', '💯', '🚀', '😎', '🤗', '😘', '🙏', '👏', '💪', '🎯', '🌟', '⭐', '🌈', '☀️', '🌙', '⚡', '💥'];
  fileInput: any;

  constructor(
    private communityService: CommunityService,
    private authService: AuthService,
    private toastService: ToastService
  ) {}

  ngOnInit() {
    this.communityService.getPosts().subscribe(posts => {
      this.posts = posts;
      // Load comments for each post
      this.posts.forEach(post => {
        this.loadComments(post.id);
      });
    });
    this.authService.getCurrentUser().subscribe(user => {
      this.currentUser = user;
      this.isProfileHidden = user?.profileVisibility === 'hidden';
      
      // Load user's liked posts and comments
      if (user) {
        this.communityService.getUserLikes(user.id).subscribe(
          (result) => {
            this.likedPostIds = new Set(result.likedPostIds);
          },
          (error) => {
            console.error('Error loading user likes:', error);
          }
        );
        
        this.communityService.getUserCommentLikes(user.id).subscribe(
          (result) => {
            this.likedCommentIds = new Set(result.likedCommentIds);
          },
          (error) => {
            console.error('Error loading user comment likes:', error);
          }
        );
      }
    });
  }

  loadComments(postId: number) {
    this.communityService.getComments(postId).subscribe(
      (comments) => {
        this.postComments.set(postId, comments);
      },
      (error) => {
        console.error('Error loading comments:', error);
      }
    );
  }

  createPost() {
    if (this.isProfileHidden) {
      this.toastService.error('You cannot post while your profile is hidden. Please make your profile public to enable posting.');
      return;
    }

    if (!this.newPostContent.trim() && !this.newPostImage) {
      this.toastService.warning('Please write something or select an image to post');
      return;
    }

    if (!this.currentUser) return;

    this.communityService.createPost(this.currentUser.id, this.newPostContent, this.newPostImage).subscribe({
      next: () => {
        this.toastService.success('Post shared successfully');
        this.newPostContent = '';
        this.newPostImage = undefined;
      },
      error: () => {
        this.toastService.error('Failed to create post');
      }
    });
  }

  triggerFileInput() {
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    if (fileInput) {
      fileInput.click();
    }
  }

  onImageSelected(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      this.toastService.error('Image size must be less than 5MB');
      return;
    }

    // Check file type
    if (!file.type.startsWith('image/')) {
      this.toastService.error('Please select an image file');
      return;
    }

    // Read file as data URL
    const reader = new FileReader();
    reader.onload = (e: any) => {
      this.newPostImage = e.target.result;
      console.log('Image selected and converted to base64');
    };
    reader.onerror = () => {
      this.toastService.error('Failed to read image file');
    };
    reader.readAsDataURL(file);
  }

  removeImage() {
    this.newPostImage = undefined;
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }
  }

  onPostButtonHover(event: MouseEvent) {
    (event.target as HTMLElement).style.backgroundColor = '#0a1f3a';
  }

  onPostButtonLeave(event: MouseEvent) {
    (event.target as HTMLElement).style.backgroundColor = '#0D3058';
  }

  toggleLike(post: Post) {
    if (!this.currentUser) {
      this.toastService.warning('Please log in to like posts');
      return;
    }

    const isLiked = this.likedPostIds.has(post.id);

    if (isLiked) {
      // Unlike
      this.communityService.unlikePost(post.id, this.currentUser.id).subscribe({
        next: () => {
          this.likedPostIds.delete(post.id);
          post.likes = Math.max(0, post.likes - 1);
          this.toastService.success('Post unliked');
        },
        error: () => {
          this.toastService.error('Failed to unlike post');
        }
      });
    } else {
      // Like
      this.communityService.likePost(post.id, this.currentUser.id).subscribe({
        next: () => {
          this.likedPostIds.add(post.id);
          post.likes++;
          this.toastService.success('Post liked');
        },
        error: (error) => {
          if (error.error?.message?.includes('Already liked')) {
            this.likedPostIds.add(post.id);
            post.likes++;
          } else {
            this.toastService.error('Failed to like post');
          }
        }
      });
    }
  }

  toggleCommentSection(postId: number) {
    if (this.expandedCommentPosts.has(postId)) {
      this.expandedCommentPosts.delete(postId);
    } else {
      this.expandedCommentPosts.add(postId);
    }
  }

  createComment(postId: number) {
    if (!this.currentUser) {
      this.toastService.warning('Please log in to comment');
      return;
    }

    const commentContent = this.commentInputs.get(postId) || '';
    if (!commentContent.trim()) {
      this.toastService.warning('Please write a comment');
      return;
    }

    console.log('Creating comment:', { postId, userId: this.currentUser.id, content: commentContent });

    this.communityService.createComment(postId, this.currentUser.id, commentContent).subscribe({
      next: () => {
        console.log('Comment created successfully');
        this.commentInputs.delete(postId);
        this.loadComments(postId);
        this.toastService.success('Comment posted successfully');
      },
      error: (error) => {
        console.error('Error creating comment:', error);
        this.toastService.error(error.error?.message || 'Failed to post comment');
      }
    });
  }

  deleteComment(commentId: number, postId: number) {
    if (!confirm('Are you sure you want to delete this comment?')) return;

    this.communityService.deleteComment(commentId).subscribe({
      next: () => {
        this.loadComments(postId);
        this.toastService.success('Comment deleted');
      },
      error: () => {
        this.toastService.error('Failed to delete comment');
      }
    });
  }

  toggleCommentLike(comment: Comment) {
    if (!this.currentUser) {
      this.toastService.warning('Please log in to like comments');
      return;
    }

    const isLiked = this.likedCommentIds.has(comment.id);

    if (isLiked) {
      // Unlike
      this.communityService.unlikeComment(comment.id, this.currentUser.id).subscribe({
        next: () => {
          this.likedCommentIds.delete(comment.id);
          // Find the comment in postComments and update like count
          for (let comments of this.postComments.values()) {
            const c = comments.find(x => x.id === comment.id);
            if (c) c.likes = Math.max(0, c.likes - 1);
          }
        },
        error: () => {
          this.toastService.error('Failed to unlike comment');
        }
      });
    } else {
      // Like
      this.communityService.likeComment(comment.id, this.currentUser.id).subscribe({
        next: () => {
          this.likedCommentIds.add(comment.id);
          // Find the comment in postComments and update like count
          for (let comments of this.postComments.values()) {
            const c = comments.find(x => x.id === comment.id);
            if (c) c.likes++;
          }
        },
        error: (error) => {
          if (error.error?.message?.includes('Already liked')) {
            this.likedCommentIds.add(comment.id);
          } else {
            this.toastService.error('Failed to like comment');
          }
        }
      });
    }
  }

  toggleEmojiPicker() {
    this.showEmojiPicker = !this.showEmojiPicker;
  }

  insertEmoji(emoji: string) {
    this.newPostContent += emoji;
    this.showEmojiPicker = false;
  }

  deletePost(postId: number) {
    if (!confirm('Are you sure you want to delete this post?')) return;

    this.communityService.deletePost(postId).subscribe({
      next: () => {
        this.toastService.success('Post deleted successfully');
      },
      error: () => {
        this.toastService.error('Failed to delete post');
      }
    });
  }
}
