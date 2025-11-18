import { AfterViewInit, Component, EventEmitter, Injector, OnInit, Output, ViewChild } from '@angular/core';
import { NgForm } from '@angular/forms';
import { GalleryComponentBase } from '@shared/common/app-component-base';
import { ProfileServiceProxy, UpdateUserProfileImageInput } from '@shared/service-proxies/service-proxies';
import { FileUploader } from 'ng2-file-upload';
import { ModalDirective } from 'ngx-bootstrap';
import { finalize } from 'rxjs/operators';
@Component({
    selector: 'changeProfilePictureModal',
    templateUrl: './change-profile-picture-modal.component.html'
})
export class ChangeProfilePictureModalComponent extends GalleryComponentBase   implements OnInit{

    @ViewChild('changeProfilePictureModal') modal: ModalDirective;

    public active = false;
    public uploader: FileUploader;
    public temporaryPictureUrl: string;
    public saving = false;
    blankItemImageUrl: string = './assets/common/images/default-profile-picture.png';
    imageChangedEvent: any = '';
    modelEdit : UpdateUserProfileImageInput = new UpdateUserProfileImageInput();
    @Output() modalClose: EventEmitter<any> = new EventEmitter<any>();
    constructor(
        injector: Injector,
        private _profileService: ProfileServiceProxy,   
    ) {
        super(injector);
    }
   
    ngOnInit() {
       
    }
    loadImage(imageId?: string) {
        let image = document.getElementById('editImage') as HTMLImageElement;
        if (!image || imageId == null || imageId == undefined) return;

        if (imageId) {
            this.download(imageId, "blob", result => {
                image.src = URL.createObjectURL(result);
            });
        }
        else {
            image.src = this.blankItemImageUrl;
        }
    }
    
    getProfile(){
        this._profileService.getUserProfileImageId()
        .pipe(finalize(() => this.loading = false))
        .subscribe((result) => {
            this.modelEdit.userImgId = result.userImgId;
            if(result != null && result != undefined){
                this.loadImage(this.modelEdit.userImgId);
            }
           
        })

    }
    fileChange(image: HTMLImageElement, event: Event) {
        let file = event.currentTarget as HTMLInputElement;
        if (file && file.files.length) {
            image.src = window.URL.createObjectURL(file.files[0]);
            this.upload(file.files[0], 4, (result) => {
                this.modelEdit.userImgId = result.galleryId;
                this.notify.success(this.l("UploadSuccess"));
            })
        }
    }
    public onShown() {
        
    }
    show(): void {    
        this.modal.show();
        this.active = true;
        this.getProfile();
    }

   
    closeForm(form?: NgForm) {
        if(form != undefined){
            this.active = false;
            form.resetForm();
            this.modal.hide();
        }
    }
  
    save(form : NgForm): void {
        this.saving = false;
        this._profileService.updateProfileImage(this.modelEdit)
                .pipe(finalize(() => { this.saving = false; }))
                .subscribe(() => {
                    abp.event.trigger('profilePictureChanged');
                    this.closeForm(form);
                });
        }
           
}
