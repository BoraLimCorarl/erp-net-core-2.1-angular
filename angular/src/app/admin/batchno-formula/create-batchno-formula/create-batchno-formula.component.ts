import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';
import { BatchNoFormulaServiceProxy, CreateOrUpdateBatchNoFormulaInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import {
    NgForm,
} from '@angular/forms';
import { finalize } from 'rxjs/operators';
@Component({
    selector: 'app-create-batchno-formula',
    templateUrl: './create-batchno-formula.component.html',
    styleUrls: ['./create-batchno-formula.component.css']
})
export class CreateBatchnoFormulaComponent extends AppComponentBase implements OnInit {

    @ViewChild('createModal') modal: ModalDirective;

    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();

    active: boolean = false;
    saving: boolean = false;
    model: CreateOrUpdateBatchNoFormulaInput;
    isSubmitted: boolean = false;
    constructor(
        injector: Injector,
        private _batchNoFormulaService: BatchNoFormulaServiceProxy,
    ) {
        super(injector);
    }

    show() {
        this.active = true;
        this.isSubmitted = false;
        this.initModel();
        this.modal.show();
    }

    onShown(): void {
    }

    save(form: NgForm, bool: boolean): void {
        this.saving = true;
        this._batchNoFormulaService.create(this.model)
            .pipe(finalize(() => this.saving = false))
            .subscribe(() => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.modalSave.emit(null);
                if (bool) {
                    this.reset(form);
                } else {
                    this.close();
                }
            });
    }

    close(): void {
        this.active = false;
        this.modal.hide();
    }


    ngOnInit() {
        this.initModel();
    }

    initModel() {
        this.model = new CreateOrUpdateBatchNoFormulaInput();
        this.model.standardPrePos = 1;  
    }

    
    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        if (form.valid) {
            this.save(form, bool);
        } 
    }
   
    reset(form: NgForm) {
        form.reset();
        this.isSubmitted = false;
    }
}
