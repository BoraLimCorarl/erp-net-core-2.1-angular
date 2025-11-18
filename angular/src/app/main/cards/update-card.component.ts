import { Component, OnInit, Output, EventEmitter, Injector, ChangeDetectorRef, Input } from '@angular/core';
import { GalleryComponentBase } from '@shared/common/app-component-base';
import { BsModalRef, BsModalService } from 'ngx-bootstrap';
import { PropertyDetailOutput, BOMServiceProxy, CreateBomInput, CreateBomItemInput, GetBomItemOutput, GetItemListInputFindFilterType, GetListItemForBOMInputFilterType, CreateCardInput, CardServiceProxy, GetListCardOutput, UpdateCardInput } from '@shared/service-proxies/service-proxies';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';
@Component({
    selector: 'app-update-card',
    templateUrl: './update-card.component.html',
    styleUrls: ['./update-card.component.css']
})
export class UpdateCardComponent extends GalleryComponentBase implements OnInit {

    @Output() onSelect: EventEmitter<any[]> = new EventEmitter<any[]>();
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    active: boolean = false;
    saving: boolean = false;
    isSubmitted: boolean = false;
    model: GetListCardOutput;
    loading: boolean;
    id:string;
    modelEdit : UpdateCardInput = new UpdateCardInput();
 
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
        this.getDetail();      
    }    
    private initVariable() {
        this.active = true;
        this.model = new GetListCardOutput(); 
    
    }

    private getDetail() {   
        this.loading = true;
        this._cardService.getDetail(this.id).pipe(finalize(() => this.loading = false)).subscribe(x => {
            this.model = x;  
        
        });
    }
    close(form?: NgForm) {
        this.active = false;
        this.saving = false;
        this.bsModalRef.hide();
        this.reset(form);
    }
    private reset(form: NgForm) {
        form.reset();    
        this.model = new GetListCardOutput();
        this.modelEdit = new  UpdateCardInput();
        this.isSubmitted = false;
        this.saving = false;     
    } 
    private save(form, bool: boolean): void {
       this.saving = true; 
       this.modelEdit.id = this.id;
       this.modelEdit.cardNumber = this.model.cardNumber;
       this.modelEdit.serialNumber = this.model.serialNumber;
       this.modelEdit.customerId = this.model.customerId;
       this.modelEdit.remark = this.model.remark; 
       this.modelEdit.cardId = this.model.cardId;  
        this._cardService.update(this.modelEdit)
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
