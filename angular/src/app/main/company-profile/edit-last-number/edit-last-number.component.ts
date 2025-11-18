import { Component, Injector, Input, ViewChild, HostListener, OnInit, AfterContentChecked, ChangeDetectorRef, Output, EventEmitter } from '@angular/core';
import { GalleryComponentBase } from '@shared/common/app-component-base';
import { CompanyProfileServiceProxy, ItemServiceProxy, UpdateAutoSequenceInput } from '@shared/service-proxies/service-proxies';
import { BsModalRef, BsModalService } from 'ngx-bootstrap';
import { finalize } from 'rxjs/operators';


@Component({
    selector: 'app-edit-last-number.component',
    templateUrl: './edit-last-number.component.html',
    styleUrls: ['./edit-last-number.component.css'],
})

export class EditLastNumberComponent extends GalleryComponentBase implements OnInit {

    @Output() onSelect: EventEmitter<any> = new EventEmitter<any>();
    @Output() submitChange: EventEmitter<any> = new EventEmitter<any>();
    @Input() isHasAccountId: boolean = false;
    @Input() param: any;
    display: boolean;
    lastNumber : string;
    saving : boolean;
    modelEdit  = new UpdateAutoSequenceInput();
    constructor(injector: Injector,
        private bsModalRef: BsModalRef,
        private _companyProfileService: CompanyProfileServiceProxy) {
        super(injector);
    }
    ngOnInit() {
        this.getDetail();
    }
    close(): void {
        this.display = false;
        this.bsModalRef.hide();
    } 
    save(): void {
        this.saving = true;
        this.modelEdit.id = this.param.id;
        this.modelEdit.lastAutoSequenceNumber = this.lastNumber;
        this._companyProfileService.updateAutoSequence(this.modelEdit)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.display = false;
                this.close();
            });
    }


    getDetail(){
        this._companyProfileService.getDetailAutoSequence(
            this.param.id
        ).pipe(finalize(() => this.loading = false)).subscribe((result) => {
            this.lastNumber = result.lastAutoSequenceNumber;                       
        });
    }
}




