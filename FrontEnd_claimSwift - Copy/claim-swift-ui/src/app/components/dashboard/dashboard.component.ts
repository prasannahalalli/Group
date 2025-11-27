import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { AuthService, User } from '../../services/auth.service';
import { ClaimService, Claim } from '../../services/claim.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  currentUser: User | null = null;
  claims: Claim[] = [];
  isLoading = false;
  showCreateClaimForm = false;
  selectedImage: File | undefined = undefined;
  selectedPdf: File | undefined = undefined;
  isSubmitting = false;
  successMessage = '';
  errorMessage = '';
  activeTab = 'claims';
  
  // File display properties
  expandedClaimId: number | null = null;
  imageUrl: SafeResourceUrl | null = null;
  pdfUrl: SafeResourceUrl | null = null;
  loadingFiles = false;

  constructor(
    private authService: AuthService,
    private claimService: ClaimService,
    private router: Router,
    private sanitizer: DomSanitizer
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    if (!this.currentUser) {
      this.router.navigate(['/login']);
      return;
    }
    this.loadUserClaims();
  }

  loadUserClaims(): void {
    if (!this.currentUser) return;

    this.isLoading = true;
    this.claimService.getClaimsByUser(this.currentUser.id).subscribe({
      next: (data) => {
        this.claims = data;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading claims:', error);
        this.isLoading = false;
      }
    });
  }

  onImageSelected(event: any): void {
    this.selectedImage = event.target.files[0];
  }

  onPdfSelected(event: any): void {
    this.selectedPdf = event.target.files[0];
  }

  submitClaim(): void {
    if (!this.selectedImage || !this.currentUser) {
      this.errorMessage = 'Please select an image';
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';
    this.isSubmitting = true;

    this.claimService.createClaim(this.currentUser.id, this.selectedImage, this.selectedPdf).subscribe({
      next: (response) => {
        console.log('✅ Claim created:', response);
        this.isSubmitting = false;
        this.successMessage = response?.message || 'Claim created successfully!';
        this.showCreateClaimForm = false;
        this.selectedImage = undefined;
        this.selectedPdf = undefined;

        // Backend returns the created claim in response.claim
        const createdClaim = response?.claim;
        if (createdClaim) {
          const claimToAdd: Claim = {
            id: createdClaim.id,
            user: createdClaim.user || this.currentUser,
            imagePath: createdClaim.imagePath || '',
            pdfPath: createdClaim.pdfPath || '',
            status: createdClaim.status || 'PENDING',
            totalEstimation: createdClaim.totalEstimation || 0,
            createdAt: createdClaim.createdAt || new Date().toISOString(),
            updatedAt: createdClaim.updatedAt || new Date().toISOString(),
            claimParts: createdClaim.claimParts || []
          };
          this.claims.unshift(claimToAdd);
          console.log('📊 Claim added to UI. Total claims now:', this.claims.length);
        } else {
          const tempClaim: Claim = {
            id: Date.now(),
            user: this.currentUser,
            imagePath: '',
            pdfPath: '',
            status: 'PENDING',
            totalEstimation: 0,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            claimParts: []
          };
          this.claims.unshift(tempClaim);
          console.log('⚠️ Using optimistic claim. Total claims now:', this.claims.length);
        }

        // Refresh after delay to get authoritative data
        setTimeout(() => this.loadUserClaims(), 1000);
        setTimeout(() => this.successMessage = '', 4000);
      },
      error: (error) => {
        this.isSubmitting = false;
        this.errorMessage = error.error?.details || 'Failed to create claim';
        console.error('❌ Create claim error:', error);
      }
    });
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'APPROVED':
        return 'badge-success';
      case 'DISAPPROVED':
        return 'badge-danger';
      case 'PENDING':
        return 'badge-warning';
      default:
        return 'badge-secondary';
    }
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  toggleCreateClaimForm(): void {
    this.showCreateClaimForm = !this.showCreateClaimForm;
    if (!this.showCreateClaimForm) {
      this.selectedImage = undefined;
      this.selectedPdf = undefined;
    }
  }

  // View claim details with files
  toggleClaimDetails(claimId: number): void {
    if (this.expandedClaimId === claimId) {
      this.expandedClaimId = null;
      this.imageUrl = null;
      this.pdfUrl = null;
    } else {
      this.expandedClaimId = claimId;
      this.loadClaimFiles(claimId);
    }
  }

  loadClaimFiles(claimId: number): void {
    console.log('📥 Loading files for claim:', claimId);
    this.loadingFiles = true;

    // Get the claim data which includes imagePath and pdfPath
    const claim = this.claims.find(c => c.id === claimId);
    
    if (!claim) {
      console.error('❌ Claim not found:', claimId);
      this.loadingFiles = false;
      return;
    }

    console.log('📋 Claim data:', claim);
    console.log('   imagePath:', claim.imagePath);
    console.log('   pdfPath:', claim.pdfPath);

    // Try to load image from claim.imagePath
    if (claim.imagePath) {
      console.log('🖼️ Attempting to load image from path:', claim.imagePath);
      
      // Check if it's already a data URL or blob URL
      if (claim.imagePath.startsWith('data:') || claim.imagePath.startsWith('blob:')) {
        console.log('✅ Using image data URL directly');
        this.imageUrl = this.sanitizer.bypassSecurityTrustResourceUrl(claim.imagePath);
      } else if (claim.imagePath.startsWith('http')) {
        console.log('✅ Using absolute image URL');
        this.imageUrl = this.sanitizer.bypassSecurityTrustResourceUrl(claim.imagePath);
      } else if (claim.imagePath.startsWith('/')) {
        console.log('✅ Building full image URL from path');
        this.imageUrl = this.sanitizer.bypassSecurityTrustResourceUrl('http://localhost:8080' + claim.imagePath);
      } else {
        // If backend returned a filename, build URL to new file endpoint
        console.log('ℹ️ Treating imagePath as filename; using /api/claims/{id}/file/image endpoint');
        const imageEndpoint = `http://localhost:8080/api/claims/${claimId}/file/image`;
        this.imageUrl = this.sanitizer.bypassSecurityTrustResourceUrl(imageEndpoint);
      }
    } else {
      console.warn('⚠️ No imagePath in claim');
      this.imageUrl = null;
    }

    // Try to load PDF from claim.pdfPath
    if (claim.pdfPath) {
      console.log('📄 Attempting to load PDF from path:', claim.pdfPath);
      
      // Check if it's already a data URL or blob URL
      if (claim.pdfPath.startsWith('data:') || claim.pdfPath.startsWith('blob:')) {
        console.log('✅ Using PDF data URL directly');
        this.pdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(claim.pdfPath);
      } else if (claim.pdfPath.startsWith('http')) {
        console.log('✅ Using absolute PDF URL');
        this.pdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(claim.pdfPath);
      } else if (claim.pdfPath.startsWith('/')) {
        console.log('✅ Building full PDF URL from path');
        this.pdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl('http://localhost:8080' + claim.pdfPath);
      } else {
        // If backend returned a filename, use the new file endpoint for PDFs
        console.log('ℹ️ Treating pdfPath as filename; using /api/claims/{id}/file/pdf endpoint');
        const pdfEndpoint = `http://localhost:8080/api/claims/${claimId}/file/pdf`;
        this.pdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(pdfEndpoint);
      }
    } else {
      console.warn('⚠️ No pdfPath in claim');
      this.pdfUrl = null;
    }

    this.loadingFiles = false;
    console.log('✅ File loading complete. imageUrl:', this.imageUrl ? 'Set' : 'Null', 'pdfUrl:', this.pdfUrl ? 'Set' : 'Null');
  }

  onImageLoadError(event: any): void {
    console.error('❌ Image failed to load in img tag:', event);
  }

  openImageInNewTab(claimId: number): void {
    const url = `http://localhost:8080/api/claims/${claimId}/file/image`;
    window.open(url, '_blank');
  }

  openPdfInNewTab(claimId: number): void {
    const url = `http://localhost:8080/api/claims/${claimId}/file/pdf`;
    window.open(url, '_blank');
  }
}
