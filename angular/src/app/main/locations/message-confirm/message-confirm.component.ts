import { Component, OnInit, Output, EventEmitter, Injector, ViewChild, HostListener, ChangeDetectorRef, Input } from '@angular/core';
import { GalleryComponentBase } from '@shared/common/app-component-base';
import { BsModalRef, BsModalService } from 'ngx-bootstrap';
import {  NgForm } from '@angular/forms';
import { UpgradePackageComponent } from '@app/main/upgrade-package/upgrade-package.component';
@Component({
    selector: 'app-message-confirm',
    templateUrl: './message-confirm.component.html',  
})
export class MessageConfirmComponent  extends GalleryComponentBase implements OnInit {

    @Output() onSelect: EventEmitter<any[]> = new EventEmitter<any[]>(); 
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();  
    @Input()  headerTitle ="";
    @Input()  bodyTilte ="";
    @Input()  isExp : boolean = false;
    active : boolean = false;   
    constructor(
        injector: Injector,
        private bsModalRef: BsModalRef,     
        private cdref: ChangeDetectorRef,   
        private modalService: BsModalService,  
    ) {
        super(injector);
    }
    ngOnInit() {     
    }
    close(form?: NgForm) {
        this.active = false;
        this.bsModalRef.hide();
       
    }

    upgrade(){
        this.close();
        let modalRef = this.modalService.show(         
            UpgradePackageComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                   
                },
                ignoreBackdropClick: true,
            }
        );
    }
   
}
