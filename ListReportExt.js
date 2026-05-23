sap.ui.define([
    "sap/m/MessageToast",
    "sap/m/MessageBox"

], function (MessageToast) {
    'use strict';



    function b64toBlob(b64Data, contentType, sliceSize) {
        contentType = contentType || '';
        sliceSize = sliceSize || 512;
        var byteCharacters = atob(b64Data);
        var byteArrays = [];
        for (var offset = 0; offset < byteCharacters.length; offset += sliceSize) {
            var slice = byteCharacters.slice(offset, offset + sliceSize);
            var byteNumbers = new Array(slice.length);
            for (var i = 0; i < slice.length; i++) {
                byteNumbers[i] = slice.charCodeAt(i);
            }
            var byteArray = new Uint8Array(byteNumbers);
            byteArrays.push(byteArray);
        }
        return new Blob(byteArrays, { type: contentType });
    }



    return {

        onBeforeRendering: function () {
            var oButton = this.getView().byId("ImprimirButton");
            if (oButton) {
                oButton.setIcon("sap-icon://print");

            }

     
            const oView = this.getView();
            const oSmartFilterBar = oView.byId("listReportFilter");

            if (oSmartFilterBar) {
                const oFilterData = oSmartFilterBar.getFilterData();

            }

            var oButton1 = this.getView().byId("VisualizarButton");

            if (oButton1) {
                oButton1.setIcon("sap-icon://vds-file");

            }
        },

        Onprint: function (oEvent) {

            let aContexts = this.extensionAPI.getSelectedContexts();

            if (!aContexts || aContexts.length === 0) {
                sap.m.MessageToast.show("Selecione ao menos uma linha.");
                return;
            }

            let oItemData = aContexts[0].getObject();
            // Verifica se a quantidade de impressões já é maior que 0 

            if (oItemData.Quant_Impress > 0) {
                this._abrirPopupMotivo(aContexts);
            } else {
                this._executarImpressao(aContexts, ""); // Impressão original (sem motivo) 
            }


            /*   const oModel = this.getOwnerComponent().getModel("processamento");
   
   
         
   
   
   
               sap.ui.core.BusyIndicator.show(0);
   
               // Itera sobre cada linha selecionada e faz um 'create' individual para cada uma
               aContexts.forEach(function (oContext) {
   
                   let oItemData = oContext.getObject();
   
                   // Prepara o objeto individual seguindo o mapeamento da sua Entity
                   let oEntry = {
                       Numordem: oItemData.NumOrdem,
                       Numordemitem: oItemData.NumOrdemItem,
                       Numitem: oItemData.NumItem,
                       Lv_Filename: "",//String vazia para ser preenchido depois no retorno ao frontend e também para mapear na segw
                       Lv_Extension: "",
                       Lv_Base64: "",
                       LV_operacao: "Imprimir",
                       Mensagem: ""
                   };
   
   
                   try {
   
                       oModel.setRefreshAfterChange(true);
                       // Chamada para o serviço OData
                       oModel.create("/ImpressaoIAIEIFSet", oEntry, {
                           groupId: "changeset_" + Math.random(),
                           success: this._handleSuccess.bind(this),
                           error: this._handleError.bind(this)
                       });
                   } catch (error) {
                       sap.ui.core.BusyIndicator.hide();
                       MessageToast.show("Ocorreu um erro ao preparar os dados de exportação.");
                       console.error("Erro em onExport:", error);
                   }
   
               }.bind(this));
   
               sap.m.MessageToast.show("Processamento iniciado para " + aContexts.length + " itens.");*/


        },


        Onpreview: function (oEvent) {


            let aContexts = this.extensionAPI.getSelectedContexts();

            if (!aContexts || aContexts.length === 0) {
                sap.m.MessageToast.show("Selecione ao menos uma linha.");
                return;
            }

            const oModel = this.getOwnerComponent().getModel("processamento");


            sap.ui.core.BusyIndicator.show(0);

            // Itera sobre cada linha selecionada e faz um 'create' individual para cada uma
            aContexts.forEach(function (oContext) {

                let oItemData = oContext.getObject();

                // Prepara o objeto individual seguindo o mapeamento da sua Entity
                let oEntry = {
                    Numordem: oItemData.NumOrdem,
                    Numordemitem: oItemData.NumOrdemItem,
                    Numitem: oItemData.NumItem,
                    Lv_Filename: "",//String vazia para ser preenchido depois no retorno ao frontend e também para mapear na segw
                    Lv_Extension: "",
                    Lv_Base64: "",
                    LV_operacao: "Visualizar",
                    Mensagem: ""
                };


                try {
                    // Chamada para o serviço OData
                    oModel.create("/ImpressaoIAIEIFSet", oEntry, {
                        groupId: "changeset_" + Math.random(),
                        success: this._handleSuccess.bind(this),
                        error: this._handleError.bind(this)
                    });

                } catch (error) {
                    sap.ui.core.BusyIndicator.hide();
                    MessageToast.show("Ocorreu um erro ao preparar os dados de exportação.");
                    console.error("Erro em onExport:", error);
                }

            }.bind(this));

            sap.m.MessageToast.show("Processamento iniciado para " + aContexts.length + " itens.");


        },

        /*-------------------------   Funções para popup do motivo de reimpressão ------------------------------*/
                                        /* -------------- INÍCIO --------------*/

        // Abri o popup
        _abrirPopupMotivo: function (aContexts) {
            if (!this._oMotivoDialog) {
                this._oMotivoDialog = sap.ui.xmlfragment("com.ache.ui5.relatorio.impressao.ext.controller.fragment.fragmentmotivo", this);
                this.getView().addDependent(this._oMotivoDialog);
            }
            this._oMotivoDialog.open();

        },


        //  Confirmar reimpressão
        onConfirmarImpressao: function () {
            var sMotivo = sap.ui.getCore().byId("idMotivoInput").getValue();
            if (!sMotivo) {
                sap.m.MessageToast.show("O motivo é obrigatório para reimpressão.");
                return;
            }
            this._oMotivoDialog.close();
            let aContexts = this.extensionAPI.getSelectedContexts();
            this._executarImpressao(aContexts, sMotivo);
        },
       
        // Cancelar reimpressão
        onCancelarMotivo:function(){
            // oEvent.getSource().getParent().close();
            this._oMotivoDialog.close();

        },


        _executarImpressao: function (aContexts, sMotivo) {
            const oModel = this.getOwnerComponent().getModel("processamento");
            sap.ui.core.BusyIndicator.show(0);

            aContexts.forEach(function (oContext) {
                let oItemData = oContext.getObject();

                // Prepara o objeto individual seguindo o mapeamento da sua Entity
                let oEntry = {
                    Numordem: oItemData.NumOrdem,
                    Numordemitem: oItemData.NumOrdemItem,
                    Numitem: oItemData.NumItem,
                    Lv_Filename: "",
                    Lv_Extension: "",
                    Lv_Base64: "",
                    LV_operacao: "Imprimir",
                    Mensagem: "",
                    // ADICIONE ESTE CAMPO ABAIXO:
                    Motivo: sMotivo // Este nome deve ser igual ao definido na sua SEGW/OData
                };

                // Chama o serviço OData
                oModel.create("/ImpressaoIAIEIFSet", oEntry, {
                    success: this._handleSuccess.bind(this),
                    error: this._handleError.bind(this)
                });
            }.bind(this));
        },
        /*-------------------------   Funções para popup do motivo de reimpressão  ------------------------------*/
                                    /* -------------- FIM --------------*/



        _base64ToBinary: function (base64) {
            var binary = atob(base64);
            var length = binary.length;
            var bytes = new Uint8Array(length);
            for (var i = 0; i < length; i++) {
                bytes[i] = binary.charCodeAt(i);
            }
            return bytes;
        },

        // Função de sucesso para a chamada OData
        _handleSuccess: function (oData, _oResponse) {
            sap.ui.core.BusyIndicator.hide();


            //   Faz a lista disparar um novo GET e recalcular o COUNT da CDS 
            if (this.extensionAPI) {
                this.extensionAPI.refreshTable();
            } else {
                this.getOwnerComponent().getModel().refresh(true);
            }


            // --------------------------------------------------------------------------------------------------------//
            MessageToast.show("Dados exportados com sucesso!");

            if (oData.Lv_Base64 && oData.LV_operacao == "Imprimir") {

                try {

                    const sFilename = `${oData.Lv_Filename}`;
                    const blob = b64toBlob(oData.Lv_Base64, "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
                    const sUrl = URL.createObjectURL(blob);
                    // const viewerUrl = `https://docs.google.com/gview?url=${sUrl}&embedded=true`;  

                    var sMensagem = "O número de ordem: " + oData.Numordem + " foi " + oData.Mensagem;

                    sap.m.MessageBox.success(sMensagem, {
                        title: "Resultado da Operação",
                        contentWidth: "500px",
                        styleClass: "sapUiSizeCompact"
                    });

                    const link = document.createElement("a");
                    link.href = window.URL.createObjectURL(blob);
                    link.download = sFilename;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);



                } catch (e) {
                    MessageToast.show("Erro ao imprimir o documento: " + e.message);
                }

            } else if (oData.Lv_Base64 && oData.LV_operacao == "Visualizar") {

                try {

                    const sFilename = `${oData.Lv_Filename}`;
                    const blob = b64toBlob(oData.Lv_Base64, "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
                    const sUrl = URL.createObjectURL(blob);

                    var sMensagem = "O número de ordem: " + oData.Numordem + " foi " + oData.Mensagem;

                    // window.open(sUrl, "_blank");


                    sap.m.MessageBox.success(sMensagem, {
                        title: "Resultado da Operação",
                        contentWidth: "500px",
                        styleClass: "sapUiSizeCompact"
                    });

                    const link = document.createElement("a");
                    link.href = window.URL.createObjectURL(blob);
                    link.download = sFilename;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);

                } catch (e) {

                    MessageToast.show("Erro ao imprimir o documento: " + e.message);
                }


            } else {


                sMensagem = oData.Mensagem;


                sap.m.MessageBox.warning(sMensagem, {
                    title: "Resultado da Operação",
                    contentWidth: "800px",
                    styleClass: "sapUiSizeCompact"
                });



                //  MessageToast.show("Nenhum arquivo retornado do servidor.");
            }
        },

        _handleError: function (oError) {
            sap.ui.core.BusyIndicator.hide();
            MessageToast.show("Erro na exportação de dados!");
            console.error("Erro na chamada OData:", oError);
        },



    }
});
