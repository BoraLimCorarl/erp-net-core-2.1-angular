import { Component, OnInit, Output, EventEmitter, Injector, ChangeDetectorRef, Input } from '@angular/core';
import { GalleryComponentBase } from '@shared/common/app-component-base';
import { BsModalRef, BsModalService } from 'ngx-bootstrap';
import { PropertyDetailOutput, BOMServiceProxy, CreateBomInput, CreateBomItemInput, GetBomItemOutput, GetItemListInputFindFilterType, GetListItemForBOMInputFilterType, CreateCardInput, CardServiceProxy } from '@shared/service-proxies/service-proxies';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';
@Component({
    selector: 'app-create-card',
    templateUrl: './create-card.component.html',
    styleUrls: ['./create-card.component.css']
})
export class CreateCardComponent extends GalleryComponentBase implements OnInit {

    @Output() onSelect: EventEmitter<any[]> = new EventEmitter<any[]>();
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    active: boolean = false;
    saving: boolean = false;
    isSubmitted: boolean = false;
    model: CreateCardInput;
    loading: boolean;
   
 
    @Input() isUpdate: boolean;   
    constructor(
        injector: Injector,
        private bsModalRef: BsModalRef,
        private cdref: ChangeDetectorRef,
        private _cardService: CardServiceProxy,
    ) {
        super(injector);
    }
    ngOnInit() {
        this.initVariable();       
    }    
    private initVariable() {
        this.active = true;
        this.model = new CreateCardInput(); 
    
    }
    close(form?: NgForm) {
        this.active = false;
        this.saving = false;
        this.bsModalRef.hide();
        this.reset(form);
    }
    private reset(form: NgForm) {
        form.reset();    
        this.model = new CreateCardInput();
        this.isSubmitted = false;
        this.saving = false;     
    } 
    private save(form, bool: boolean): void {
       this.saving = true;   
        this._cardService.create(this.model)
            .pipe(finalize(() => this.isSubmitted = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                if (bool) {
                    this.reset(form);
                } else {
                    this.close(form);
                    this.modalSave.emit(null);
                }
               
            });
           
            this.saving = false;
    }

    public onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;  
        if (form.valid) {
            this.save(form, bool);     
        }   
           
    }
}
