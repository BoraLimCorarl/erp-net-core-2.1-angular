import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';
import { BatchNoFormulaServiceProxy, CreateOrUpdateBatchNoFormulaInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import {
    NgForm,
} from '@angular/forms';
import { finalize } from 'rxjs/operators';
@Component({
    selector: 'app-edit-batchno-formula',
    templateUrl: './edit-batchno-formula.component.html',
    styleUrls: ['./edit-batchno-formula.component.css']
})
export class EditBatchnoFormulaComponent extends AppComponentBase implements OnInit {

    @ViewChild('editModal') modal: ModalDirective;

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

    show(params: any) {
        this.active = true;
        this.isSubmitted = false;
        this.getDetail(params.id);
        this.modal.show();
    }

    getDetail(id) {
        this.saving = true;
        this._batchNoFormulaService.getDetail(id)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.model = new CreateOrUpdateBatchNoFormulaInput();
                this.model.init(result);
            });
    }

    onShown(): void {
    }

    save(form: NgForm): void {
        this.saving = true;
        this._batchNoFormulaService.update(this.model)
            .pipe(finalize(() => this.saving = false))
            .subscribe(() => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.modalSave.emit(null);
                this.close();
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


    onSubmit(form: NgForm) {
        this.isSubmitted = true;
        if (form.valid) {
            this.save(form);
        }
    }

}
