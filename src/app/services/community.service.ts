import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';

export interface Post {
  id: number;
  userId: number;
  name: string;
  content: string;
  image?: string;
  likes: number;
  comments: number;
  createdAt: string;
  profilePicture?: string;
  role?: string;
}

export interface Comment {
  id: number;
  postId: number;
  userId: number;
  name: string;
  content: string;
  likes: number;
  createdAt: string;
  profilePicture?: string;
  role?: string;
}

@Injectable({
  providedIn: 'root'
})
export class CommunityService {
  private posts = new BehaviorSubject<Post[]>([]);

  constructor(private http: HttpClient) {
    this.loadPosts();
  }

  loadPosts() {
    this.http.get<Post[]>('/api/posts').subscribe(
      posts => this.posts.next(posts)
    );
  }

  getPosts(): Observable<Post[]> {
    return this.posts.asObservable();
  }

  createPost(userId: number, content: string, image?: string): Observable<any> {
    return this.http.post('/api/posts', { userId, content, image }).pipe(
      tap(() => this.loadPosts())
    );
  }

  deletePost(postId: number): Observable<any> {
    return this.http.delete(`/api/posts/${postId}`).pipe(
      tap(() => this.loadPosts())
    );
  }

  likePost(postId: number, userId: number): Observable<any> {
    return this.http.post(`/api/posts/${postId}/like/${userId}`, {});
  }

  unlikePost(postId: number, userId: number): Observable<any> {
    return this.http.delete(`/api/posts/${postId}/like/${userId}`);
  }

  getUserLikes(userId: number): Observable<any> {
    return this.http.get(`/api/posts/user-likes/${userId}`);
  }

  // Comment methods
  getComments(postId: number): Observable<Comment[]> {
    return this.http.get<Comment[]>(`/api/posts/${postId}/comments`);
  }

  createComment(postId: number, userId: number, content: string): Observable<any> {
    return this.http.post(`/api/posts/${postId}/comments`, { userId, content }).pipe(
      tap(() => this.loadPosts())
    );
  }

  deleteComment(commentId: number): Observable<any> {
    return this.http.delete(`/api/comments/${commentId}`).pipe(
      tap(() => this.loadPosts())
    );
  }

  likeComment(commentId: number, userId: number): Observable<any> {
    return this.http.post(`/api/comments/${commentId}/like/${userId}`, {});
  }

  unlikeComment(commentId: number, userId: number): Observable<any> {
    return this.http.delete(`/api/comments/${commentId}/like/${userId}`);
  }

  getUserCommentLikes(userId: number): Observable<any> {
    return this.http.get(`/api/comments/user-likes/${userId}`);
  }
}
