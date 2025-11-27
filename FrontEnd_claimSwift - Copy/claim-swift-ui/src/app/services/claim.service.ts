import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ClaimPart {
  id?: number;
  partName: string;
  amount: number;
}

export interface User {
  id: number;
  username: string;
  email: string;
  contactNumber?: string;
  insuranceNumber?: string;
  vehicleNumber?: string;
  role?: string;
}

export interface Claim {
  id: number;
  user: User | any;
  imagePath: string;
  pdfPath: string;
  status: string;
  totalEstimation?: number;
  createdAt: string;
  updatedAt: string;
  claimParts: ClaimPart[];
}

@Injectable({
  providedIn: 'root'
})
export class ClaimService {
  private apiUrl = 'http://localhost:8080/api/claims';
  private filesUrl = 'http://localhost:8080/api/claims';

  constructor(private http: HttpClient) {}

  createClaim(userId: number, image: File, pdf?: File): Observable<any> {
    const formData = new FormData();
    formData.append('userId', userId.toString());
    formData.append('image', image);
    if (pdf) {
      formData.append('pdf', pdf);
    }

    return this.http.post(`${this.apiUrl}/create`, formData);
  }

  getAllClaims(): Observable<Claim[]> {
    console.log('🔗 Calling GET /api/claims/all');
    return this.http.get<Claim[]>(`${this.apiUrl}/all`);
  }

  getClaimsByUser(userId: number): Observable<Claim[]> {
    return this.http.get<Claim[]>(`${this.apiUrl}/user/${userId}`);
  }

  getClaimById(id: number): Observable<Claim> {
    return this.http.get<Claim>(`${this.apiUrl}/${id}`);
  }

  approveClaim(id: number, claimParts: ClaimPart[]): Observable<any> {
    console.log(`✅ Approving claim ${id} with parts:`, claimParts);
    // Send the parts array with proper headers
    return this.http.post(`${this.apiUrl}/${id}/approve`, claimParts, {
      headers: { 'Content-Type': 'application/json' }
    });
  }

  disapproveClaim(id: number): Observable<any> {
    console.log(`❌ Disapproving claim ${id}`);
    return this.http.post(`${this.apiUrl}/${id}/disapprove`, {}, {
      headers: { 'Content-Type': 'application/json' }
    });
  }

  getClaimImage(claimId: number): Observable<Blob> {
    return this.http.get(`${this.filesUrl}/${claimId}/file/image`, { responseType: 'blob' });
  }

  getClaimPdf(claimId: number): Observable<Blob> {
    return this.http.get(`${this.filesUrl}/${claimId}/file/pdf`, { responseType: 'blob' });
  }
}
