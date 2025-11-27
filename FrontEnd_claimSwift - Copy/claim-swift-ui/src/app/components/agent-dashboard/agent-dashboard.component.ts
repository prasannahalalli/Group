import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ClaimService, Claim } from '../../services/claim.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-agent-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './agent-dashboard.component.html',
  styleUrls: ['./agent-dashboard.component.css']
})
export class AgentDashboardComponent implements OnInit, OnDestroy {

  claims: Claim[] = [];
  isLoading: boolean = false;
  successMessage: string = '';
  errorMessage: string = '';
  private refreshInterval: any;
  
  // View claim details
  selectedClaim: Claim | null = null;
  claimParts: { partName: string; amount: number }[] = [];
  totalEstimation: number = 0;
  viewMode: 'list' | 'details' = 'list';
  
  // File display
  imageUrl: SafeResourceUrl | null = null;
  pdfUrl: SafeResourceUrl | null = null;

  constructor(private claimService: ClaimService, private router: Router, private sanitizer: DomSanitizer) {}

  ngOnInit(): void {
    console.log('🔄 Agent Dashboard Loading...');
    this.loadClaims();
    // Refresh claims every 2 seconds to pick up new submissions
    this.refreshInterval = setInterval(() => {
      console.log('🔄 Auto-refreshing claims...');
      this.loadClaims();
    }, 2000);
  }

  ngOnDestroy(): void {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
      console.log('✅ Cleanup: Cleared refresh interval');
    }
  }

  loadClaims() {
    this.isLoading = true;
    console.log('🔄 Loading all claims from http://localhost:8080/api/claims/all');

    this.claimService.getAllClaims().subscribe({
      next: (data: any) => {
        console.log('✅ Raw backend response:', data);
        const claims = Array.isArray(data) ? data : (data?.data || data?.claims || []);
        console.log('📊 Parsed claims count:', claims.length);
        claims.forEach((c: any, i: number) => {
          console.log(`   [${i+1}] ID:${c.id} Status:${c.status} User:${c.user?.username} Parts:${c.claimParts?.length}`);
          console.log(`       imagePath: ${c.imagePath}, pdfPath: ${c.pdfPath}`);
        });
        this.claims = claims;
        this.isLoading = false;
        if (this.claims.length > 0) {
          this.errorMessage = '';
        } else {
          console.warn('⚠️ Backend returned empty claims');
        }
      },
      error: err => {
        console.error('❌ Error loading claims:', err);
        console.error('   Status:', err.status, 'StatusText:', err.statusText);
        let errorDetail = 'Failed to load claims.';
        if (err.status === 0) {
          errorDetail = '❌ Cannot connect to http://localhost:8080. Backend not running?';
        } else if (err.status === 404) {
          errorDetail = '❌ Endpoint /api/claims/all not found (404)';
        } else if (err.status === 403 || err.status === 401) {
          errorDetail = '❌ Access denied (401/403)';
        } else if (err.status >= 500) {
          errorDetail = `❌ Backend error (${err.status})`;
        }
        if (!this.claims || this.claims.length === 0) {
          this.errorMessage = errorDetail;
        }
        this.isLoading = false;
        setTimeout(() => this.loadClaims(), 3000);
      }
    });
  }

  refreshClaims() {
    console.log('🔄 Refresh clicked');
    this.loadClaims();
  }

  updateClaimStatus(claim: Claim, newStatus: string) {
    if (!newStatus) {
      this.errorMessage = 'Please select a valid status.';
      return;
    }

    if (newStatus === 'APPROVED') {
      const parts = claim.claimParts && claim.claimParts.length > 0
        ? claim.claimParts
        : [{ partName: 'Damage Assessment', amount: claim.totalEstimation || 0 }];

      this.claimService.approveClaim(claim.id, parts).subscribe({
        next: () => {
          this.successMessage = 'Claim approved successfully';
          claim.status = 'APPROVED';
          setTimeout(() => this.successMessage = '', 3000);
        },
        error: (err: any) => {
          console.error('Error approving claim', err);
          this.errorMessage = 'Failed to approve claim.';
        }
      });
    } else if (newStatus === 'DISAPPROVED') {
      this.claimService.disapproveClaim(claim.id).subscribe({
        next: () => {
          this.successMessage = 'Claim disapproved successfully';
          claim.status = 'DISAPPROVED';
          setTimeout(() => this.successMessage = '', 3000);
        },
        error: (err: any) => {
          console.error('Error disapproving claim', err);
          this.errorMessage = 'Failed to disapprove claim.';
        }
      });
    }
  }

  logout() {
    this.router.navigate(['/login']);
  }

  // View claim details
  viewClaimDetails(claim: Claim) {
    console.log('👁️ Viewing claim details:', claim.id);
    this.selectedClaim = claim;
    this.claimParts = claim.claimParts && claim.claimParts.length > 0 
      ? JSON.parse(JSON.stringify(claim.claimParts)) 
      : [{ partName: '', amount: 0 }];
    this.totalEstimation = claim.totalEstimation || 0;
    this.viewMode = 'details';
    
    // Load image and PDF from backend
    this.loadClaimFiles(claim.id);
  }

  loadClaimFiles(claimId: number) {
    console.log('📥 Loading files for claim:', claimId);
    
    // Load image
    this.claimService.getClaimImage(claimId).subscribe({
      next: (imageBlob: Blob) => {
        console.log('✅ Image loaded:', imageBlob.size, 'bytes');
        const imageUrl = URL.createObjectURL(imageBlob);
        this.imageUrl = this.sanitizer.bypassSecurityTrustResourceUrl(imageUrl);
      },
      error: (err: any) => {
        console.warn('⚠️ Could not load image:', err);
        this.imageUrl = null;
      }
    });
    
    // Load PDF
    this.claimService.getClaimPdf(claimId).subscribe({
      next: (pdfBlob: Blob) => {
        console.log('✅ PDF loaded:', pdfBlob.size, 'bytes');
        const pdfUrl = URL.createObjectURL(pdfBlob);
        this.pdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(pdfUrl);
      },
      error: (err: any) => {
        console.warn('⚠️ Could not load PDF:', err);
        this.pdfUrl = null;
      }
    });
  }

  closeClaimDetails() {
    this.selectedClaim = null;
    this.claimParts = [];
    this.totalEstimation = 0;
    this.viewMode = 'list';
    this.imageUrl = null;
    this.pdfUrl = null;
  }

  addPartField() {
    this.claimParts.push({ partName: '', amount: 0 });
  }

  removePartField(index: number) {
    this.claimParts.splice(index, 1);
    this.calculateTotal();
  }

  calculateTotal() {
    this.totalEstimation = this.claimParts.reduce((sum, part) => sum + (part.amount || 0), 0);
  }

  approveClaimWithParts() {
    if (!this.selectedClaim) return;
    
    // Validate parts
    const validParts = this.claimParts.filter(p => p.partName && p.amount > 0);
    if (validParts.length === 0) {
      this.errorMessage = 'Please add at least one part with amount.';
      return;
    }

    console.log(`📤 Sending approval for claim #${this.selectedClaim.id} with parts:`, validParts);
    this.claimService.approveClaim(this.selectedClaim.id, validParts).subscribe({
      next: (response) => {
        console.log('✅ Approval successful:', response);
        this.successMessage = 'Claim approved successfully!';
        this.selectedClaim!.status = 'APPROVED';
        this.selectedClaim!.totalEstimation = this.totalEstimation;
        this.selectedClaim!.claimParts = validParts;
        this.closeClaimDetails();
        setTimeout(() => this.successMessage = '', 3000);
        this.loadClaims();
      },
      error: (err: any) => {
        console.error('❌ Error approving claim:', err);
        console.error('   Status:', err.status);
        console.error('   Message:', err.message);
        console.error('   Response:', err.error);
        let errorMsg = 'Failed to approve claim.';
        if (err.status === 0) {
          errorMsg = '❌ Cannot connect to backend. Make sure backend is running on port 8080.';
        } else if (err.status === 400) {
          errorMsg = `❌ Bad request: ${err.error?.message || 'Invalid claim data'}`;
        } else if (err.status === 404) {
          errorMsg = '❌ Claim not found (404)';
        } else if (err.status === 500) {
          errorMsg = `❌ Backend error: ${err.error?.message || 'Internal server error'}`;
        }
        this.errorMessage = errorMsg;
      }
    });
  }

  disapproveClaimWithReason() {
    if (!this.selectedClaim) return;
    
    console.log(`📤 Sending disapproval for claim #${this.selectedClaim.id}`);
    this.claimService.disapproveClaim(this.selectedClaim.id).subscribe({
      next: (response) => {
        console.log('✅ Disapproval successful:', response);
        this.successMessage = 'Claim disapproved successfully!';
        this.selectedClaim!.status = 'DISAPPROVED';
        this.closeClaimDetails();
        setTimeout(() => this.successMessage = '', 3000);
        this.loadClaims();
      },
      error: (err: any) => {
        console.error('❌ Error disapproving claim:', err);
        console.error('   Status:', err.status);
        console.error('   Message:', err.message);
        console.error('   Response:', err.error);
        let errorMsg = 'Failed to disapprove claim.';
        if (err.status === 0) {
          errorMsg = '❌ Cannot connect to backend. Make sure backend is running on port 8080.';
        } else if (err.status === 400) {
          errorMsg = `❌ Bad request: ${err.error?.message || 'Invalid claim data'}`;
        } else if (err.status === 404) {
          errorMsg = '❌ Claim not found (404)';
        } else if (err.status === 500) {
          errorMsg = `❌ Backend error: ${err.error?.message || 'Internal server error'}`;
        }
        this.errorMessage = errorMsg;
      }
    });
  }

  onImageLoadError(event: any) {
    console.error('❌ Failed to load image:', event);
    console.error('   Image URL was:', event.target?.src);
  }

  onPdfLoadError(event: any) {
    console.error('❌ Failed to load PDF:', event);
    console.error('   PDF URL was:', event.target?.src);
  }
}
